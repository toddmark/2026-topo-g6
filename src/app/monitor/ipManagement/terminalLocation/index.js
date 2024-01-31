import ipManagementService from "@/api/monitor/ipManagementService.js";
import { export_table_to_excel } from "@/utils/Export2Excel";
import { getObject, getArray } from "@/utils/index";
import { getDefaultIpHistoryDialog } from "./utils";

export default {
  name: "terminalLocation",
  components: {},
  data() {
    return {
      config: {
        partitionId: null,
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "ip_data_change",
        },
        columns: [
          {
            name: "ip",
            label: "IP地址",
            width: 160,
            widthFixed: true,
            // type: "IP",
            // router: {
            //   name: "terminalLocationDetail",
            //   params: "ip",
            //   query: "linkId",
            // },
          },
          {
            name: "mac",
            label: "MAC地址",
            widthFixed: true,
            width: 160,
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 170,
            widthFixed: true,
            // type: "router",
            // router: {
            //   name: "resourceShow",
            //   params: [
            //     { paramKey: "meta", key: "metaClass" },
            //     { template: "resource" },
            //     { paramKey: "id", key: "id" },
            //   ],
            // },
          },
          {
            name: "metaClass",
            label: "资源类型",
            type: "meta",
            width: 120,
            widthFixed: true,
          },
          {
            name: "linkResource",
            label: "接入设备",
            width: 280,
            sortable: false,
          },
          {
            name: "linkPort",
            label: "接入端口",
            width: 270,
            sortable: false,
          },
          {
            name: "linkVlan",
            label: "接入Vlan",
            width: 150,
            sortable: false,
          },
          {
            name: "whitelisted",
            label: "准入",
            type: "template",
            width: 70,
            widthFixed: true,
          },
          {
            name: "ipStatus",
            label: "在线状态",
            type: "template",
            width: 120,
            widthFixed: true,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: "Date",
            width: 180,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              name: "history",
              label: "变更记录",
              icon: "&#xe633",
              act: this.handleHistoryIconClick,
            },
            {
              name: "moveOut",
              label: "加入白名单",
              icon: "&#xe6a1",
              act: this.handleMoveInClick,
              validate: (row, index) => {
                return !row.whitelisted;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      // IP历史相关属性
      ipHistoryDialog: getDefaultIpHistoryDialog(),
      downloading: false,
    };
  },
  computed: {
    ifSeletedRoot() {
      const { selectedData } = this;
      const ifSeletedRoot = selectedData?.id === 1;

      return ifSeletedRoot;
    },
    rate() {
      const { online, offline, unused } = this.counts;
      const total = online + offline + unused;
      const rate = {};

      rate.online = online / total;
      rate.offline = offline / total;
      rate.onlinePercent = `${rate.online * 100}%`;
      rate.offlinePercent = `${(rate.offline + rate.online) * 100}%`;
      const onlineFixed = (rate.online * 100).toFixed(1);
      rate.onlinePercentFixed = `${Number(onlineFixed)}%`;

      return rate;
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {},
  methods: {
    queryIpList(config) {
      config = { ...this.config, ...config };
      ipManagementService.queryPage(config).then((res) => {
        if (res.status == 200) {
          const data = getObject(res.data);
          const rows = getArray(data.rows);

          this.page = rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    queryHistoryList(config) {
      console.log("queryHistoryList");
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(
        model.filters,
        "ip",
        "EQ",
        this.ipHistoryDialog.form.ip
      );

      this.ipHistoryDialog.loading = true;

      ipManagementService
        .queryHistoryPage(model)
        .then((res) => {
          if (res.status == 200) {
            this.ipHistoryDialog.page = res.data.rows;
            this.ipHistoryDialog.tableConfig.total = res.data.total;
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.ipHistoryDialog.loading = false;
        });
    },
    handleHistoryIconClick(row) {
      const { id, ip } = row;
      this.ipHistoryDialog.form.id = id;
      this.ipHistoryDialog.form.ip = ip;
      this.ipHistoryDialog.visible = true;
    },
    handleHistoryDialogCancel() {
      this.ipHistoryDialog.visible = false;
    },
    historyDialogClosed() {
      this.ipHistoryDialog = getDefaultIpHistoryDialog();
    },
    handleMoveInClick(row) {
      this.$confirm("确认准入授权吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // this.moveIn([row.ip]);
          this.moveIn([row]);
        })
        .catch(() => {});
    },
    addSelectionToWhiteList() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再准入授权",
          type: "warning",
        });

        return;
      }

      this.$confirm("确认准入授权吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.moveIn(selection);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    moveIn(data) {
      return ipManagementService.addWhiteList(data).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "准入授权成功",
            type: "success",
          });

          this.$refs.table.reloadData();
        } else {
          this.$errorTip("准入授权失败:" + res.message);
        }
      });
    },
    download() {
      this.$confirm("确认导出吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // console.log(document.getElementById("static-table"));
          // exportExcel("static-table");
          // this.downloading = true;
          // this.$download(
          //   this.$getServer().cmdb,
          //   "/api/v1/form/export/" + row.name
          // ).finally(() => {
          //   this.downloading = false;
          // });
        })
        .catch(() => {});
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};
