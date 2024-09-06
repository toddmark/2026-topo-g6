import ipManagementService from "@/api/monitor/ipManagementService.js";
import formDataService from "@/api/form/formDataService.js";
import * as ipScanService from "@/api/ip/ipScanService";
import { getArray } from "@/utils/index.js";
import { levelOrderTraversal, markNodeLevel } from "@/utils/tree";
import { getDefaultConfigDialog } from "./utils";

export default {
  name: "dataFetchingDevice",
  components: {},
  computed: {
    moveToRightBtnDisabled() {
      return this.configDialog.selectionOfToBeSelected.length === 0;
    },
    moveToLeftBtnDisabled() {
      return this.configDialog.selectionOfSelected.length === 0;
    },
  },
  data() {
    return {
      config: {
        partitionId: null,
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: ["ip_data_change", "ip_scan_switch_config"],
        },
        columns: [
          {
            name: "ip",
            label: "管理IP",
            width: 162,
            widthFixed: true,
            type: "IP",
            // type: "router",
            // dataType: "IP",
            // router: {
            //   name: "dataFetchingDeviceDetail",
            //   params: "ip",
            //   query: "linkId",
            // },
          },
          {
            name: "label",
            label: "资源名称",
            width: 250,
            widthFixed: true,
            type: "router",
            router: {
              name: "performanceDetail",
              params: [
                { paramKey: "meta", key: "metaClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
          },
          {
            name: "metaClass",
            label: "厂商",
            type: "enum",
            enum: "network_manufacturer",
            width: 131,
            widthFixed: true,
          },
          {
            name: "model",
            label: "型号",
            width: 235,
          },
          {
            name: "arpCount",
            label: "ARP计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "fdbCount",
            label: "FDB计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "lldpCount",
            label: "LLDP计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "devStatus",
            label: "协议状态",
            type: "template",
            width: 120,
            search: false,
          },
          {
            name: "ipStatus",
            label: "Ping状态",
            type: "template",
            width: 120,
            search: false,
          },
          {
            name: "refreshTime",
            label: "最新采集时间",
            width: 170,
            type: "template",
          },
        ],
        operation: {
          actions: [
            {
              name: "moveOut",
              label: "移出",
              icon: "&#xe6a2",
              permission: "monitor:dataFetchingDevice:config",
              act: this.handleMoveOutClick,
            },
          ],
        },
        sort: { column: "id", order: "desc" },
      },
      page: [],
      multipleSelection: [],
      // dialog of 配置
      configDialog: getDefaultConfigDialog(),
      filterText: "",
      // left tree ---- start
      treeData: [],
      // 默认属性
      defaultProps: {
        children: "children",
        label: "label",
      },
      selectedTreeItem: null,
      // left tree ---- end
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  methods: {
    queryIpList(config) {
      console.log("selectedTreeItem", this.selectedTreeItem);
      config = { ...this.config, ...config };
      ipManagementService.querySwitchPage(config).then((res) => {
        if (res.status == 200) {
          const rows = res.data.rows.map((row) => {
            const keys = [
              "arpCount",
              "fdbCount",
              "lldpCount",
              "devStatus",
              "ipStatus",
            ];

            keys.forEach((key) => {
              row[key] = row[key] == null ? "-" : row[key];
            });

            return row;
          });

          this.page = rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    queryToBeSelectedList(config) {
      let model = JSON.parse(JSON.stringify(config));
      const currentSelectedPage = [...this.configDialog.pager.getList()];
      if (currentSelectedPage.length > 0) {
        let ids = [];
        for (let res of currentSelectedPage) {
          ids.push(res.id);
        }
        model.filters = this.__andFilter(model.filters, {column: "id", comparison: "N_I", params: ids});
      }

      const meta = "network";
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      formDataService
        .page(formName, model, meta)
        .then((res) => {
          if (res.status == 200) {
            this.configDialog.toBeSelectedPage = res.data.rows;
            this.configDialog.toBeSelectedTableConfig.total = res.data.total;
          } else {
            this.$error("读取失败", res.message);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
        });
    },
    querySelectedList(config) {
      const { list, total } = this.configDialog.pager.getPageList(config);

      this.configDialog.selectedPage = list;
      this.configDialog.selectedTableConfig.total = total;
    },
    batchDelSelResource() {
      let selection = this.$refs.selectedTable.getSelection();

      if (selection.length == 0) {
        return;
      }

      const ifMoveAllInCurrentPage =
        selection.length === this.configDialog.selectedPage.length;
      const ifNotFirstPage = this.configDialog.selectedTableConfig.pageNum > 1;

      if (ifMoveAllInCurrentPage && ifNotFirstPage) {
        this.configDialog.selectedTableConfig.pageNum--;
      }

      const deleteIds = selection.reduce((map, item) => {
        const { id } = item;

        map[id] = true;

        return map;
      }, {});

      this.configDialog.pager.deleteFromList({
        condition: (item) => {
          return deleteIds[item.id];
        },
      });

      this.$refs.selectedTable.reloadData();
      this.$refs.toBeSelectedTable.reloadData();
    },
    addResource() {
      let selection = this.$refs.toBeSelectedTable.getSelection();

      if (selection.length == 0) {
        return;
      }

      selection = selection.filter(
        (sel) =>
          this.configDialog.selectedPage.findIndex(
            (item) => item.id === sel.id
          ) < 0
      );

      const ifMoveAllInCurrentPage =
        selection.length === this.configDialog.toBeSelectedPage.length;
      const ifNotFirstPage =
        this.configDialog.toBeSelectedTableConfig.pageNum > 1;

      if (ifMoveAllInCurrentPage && ifNotFirstPage) {
        this.configDialog.toBeSelectedTableConfig.pageNum--;
      }

      this.configDialog.pager.pushAfterList({ list: selection });

      this.$refs.selectedTable.reloadData();
      this.$refs.toBeSelectedTable.reloadData();
    },
    toBeSelectedChange(selection) {
      this.configDialog.selectionOfToBeSelected = selection;
    },
    selectedChange(selection) {
      this.configDialog.selectionOfSelected = selection;
    },
    openConfigDialog() {
      this.configDialog.visible = true;
      this.configDialog.loading = true;

      ipManagementService
        .querySwitchPageAll()
        .then((res) => {
          if (res.status == 200) {
            const rows = res.data.map((row) => {
              row._id = row.id;
              row.id = row.resourceId;
              return row;
            });
            this.configDialog.pager.setList({ list: rows });
            this.$refs.selectedTable.reloadData();
            this.$refs.toBeSelectedTable.reloadData();
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.configDialog.loading = false;
        });
    },
    cancelConfigDialog() {
      this.configDialog.visible = false;
    },
    confirmConfigDialog() {
      // send save request
      this.configDialog.confirmBtnLoading = true;

      const switchList = this.configDialog.pager
        .getList()
        .map((item) => item.id);

      ipManagementService
        .updateConfigSwitch(switchList)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.cancelConfigDialog();
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.configDialog.confirmBtnLoading = false;
        });
    },
    configDialogClosed() {
      this.configDialog = getDefaultConfigDialog();
    },
    handleMoveOutClick(row) {
      this.$hiteConfirm("确认移出吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.moveOut(row.id);
        })
        .catch(() => {});
    },
    moveSelectionOut() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再移出",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认移出吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const ids = selection.map((item) => item.id).join(",");
          this.moveOut(ids);
        })
        .catch(() => {});
    },
    moveOut(data) {
      return ipManagementService.deleteConfigSwitch(data).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "移出成功",
            type: "success",
          });
          this.refresh();
        } else {
          this.$errorTip("移出失败:" + res.message);
        }
      });
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};
