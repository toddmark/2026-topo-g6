import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getObject, getArray } from "@/utils/index";
import TopoBox from "@/app/components/topoBox/index.vue";
import { executeAnimation } from "@/app/components/topoBox/utils/index";
import {
  getDefaultIpHistoryDialog,
  getDefaultLocationDialog,
  edgesToG6,
  nodesToG6,
} from "./utils";
import { queryUpLinkTopology } from "./utils/request";
import { getLayoutMap } from "./utils/constant";

export default {
  name: "terminalLocation",
  components: { TopoBox },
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
            width: 150,
            type: "IP",
            // router: {
            //   name: "terminalLocationDetail",
            //   params: "ip",
            //   query: "linkId",
            // },
          },
          {
            name: "mac",
            label: "MAC地址",
            width: 156,
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 169,
            type: "template",
            className: "router-tool-tip-color",
            showOverflowTooltip: true,
          },
          {
            name: "metaClass",
            label: "资源类型",
            type: "meta",
            width: 110,
          },
          {
            name: "linkIp",
            label: "接入设备",
            width: 244,
            sortable: false,
          },
          {
            name: "linkPort",
            label: "接入端口",
            width: 244,
            sortable: false,
          },
          {
            name: "linkVlan",
            label: "接入Vlan",
            width: 140,
            sortable: false,
          },
          {
            name: "whitelisted",
            label: "准入",
            type: "template",
            isBoolean: true,
            width: 70,
          },
          {
            name: "ipStatus",
            label: "在线状态",
            type: "template",
            enum: "ip_monitor_status",
            width: 95,
            search: false,
            sortable: false,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: "Date",
            width: 170,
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
              label: "准入授权",
              icon: "&#xe6a1",
              act: this.handleMoveInClick,
              permission: "monitor:terminalLocation:allow",
              validate: (row, index) => {
                return !row.whitelisted;
              },
            },
            {
              name: "location",
              label: "定位",
              icon: "&#xe6b3",
              act: this.handleLocationClick,
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      // IP历史相关属性
      ipHistoryDialog: getDefaultIpHistoryDialog(),
      locationDialog: getDefaultLocationDialog(),
      downloading: false,
      isExport: false,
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
  methods: {
    queryIpList(config) {
      config = { ...this.config, ...config };
      if (!this.isExport) {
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
      } else {
        this.isExport = false;
        ipManagementService.downloadIpManager(config);
      }
    },
    queryHistoryList(config) {
      console.log("queryHistoryList");
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(model.filters, {
        column: "ip",
        comparison: "EQ",
        params: this.ipHistoryDialog.form.ip,
      });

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
    async handleResourceLabelClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = data.row;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({
          name: "performanceDetail",
          params: { id: data.row.resourceId, meta: data.row.metaClass },
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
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
    historyDialogClose() {
      this.ipHistoryDialog = getDefaultIpHistoryDialog();
    },
    handleMoveInClick(row) {
      this.$hiteConfirm("确认准入授权吗?", "提示", {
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
    async handleLocationClick(row) {
      if (this.locationDialog.loading) {
        return;
      }

      this.locationDialog.loading = true;

      if (row.linkIp && row.linkIp.length) {
        const { status, res } = await this.$isIpDeleted({
          ips: JSON.stringify(row.linkIp.split(";")),
        });

        if (status === "deleted") {
          this.locationDialog.loading = false;
          this.$message.warning("接入设备已删除");
          return;
        } else if (status === "requestFailed") {
          this.locationDialog.loading = false;
          this.$error("读取资源失败", res);
          return;
        }
      }

      this.locationDialog.visible = true;

      const { ip, resourceId, metaClass, linkIp, linkPort, linkPortIndex } =
        row;
      const data = {
        ip,
        resourceId,
        metaClass,
        linkIp,
        linkPort,
        linkPortIndex,
      };

      const timeStamp = Date.now();
      this.locationDialog.timeStamp = timeStamp;

      const { nodeList, linkList } = await queryUpLinkTopology(data, this);

      if (timeStamp !== this.locationDialog.timeStamp) return; // 防止接口过慢时，重复打开dialog，回显上次请求的数据

      const topoData = {
        edges: edgesToG6(linkList),
        nodes: nodesToG6(nodeList),
      };

      this.locationDialog.layoutMap = getLayoutMap(topoData);
      this.locationDialog.initParams = {
        layout: this.locationDialog.layoutMap.dagre,
        fitView: true,
        fitViewPadding: 20,
      };

      this.locationDialog.topoData = topoData;
      this.locationDialog.row = row;
      this.locationDialog.loading = false;
    },
    locationDialogClose() {
      this.locationDialog = getDefaultLocationDialog();
    },
    afterLocationFirstLayout() {
      const { topoBox } = this.$refs;
      const { topo } = topoBox.$refs;
      const { graph } = topo.G6UtilIns;

      const { ip } = this.locationDialog.row;
      const target = graph.findById(ip);

      if (target) {
        // 精确点击
        target.setState("selected", true);
        executeAnimation({ node: target, graph });
      }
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

      this.$hiteConfirm("确认准入授权吗?", "提示", {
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
      // this.$hiteConfirm("确认导出吗?", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "warning",
      // })
      //   .then(() => {
      //     // console.log(document.getElementById("static-table"));
      //     // exportExcel("static-table");
      //     // this.downloading = true;
      //     // this.$download(
      //     //   this.$getServer().cmdb,
      //     //   "/api/v1/form/export/" + row.name
      //     // ).finally(() => {
      //     //   this.downloading = false;
      //     // });
      //   })
      //   .catch(() => {});
      this.isExport = true;
      this.$refs.table.reloadData();
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};
