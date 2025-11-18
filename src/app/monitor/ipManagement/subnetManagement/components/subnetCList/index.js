import ipManagementService from "@/api/monitor/ipManagementService.js";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import TopoBox from "@/app/components/topoBox/index.vue";
import { executeAnimation } from "@/app/components/topoBox/utils/index";
import MonitorStatusDialog from "@/app/components/ip/monitor/statusDialog/index.vue";
import { SOURCE_IP } from "@/app/components/ip/monitor/statusTable/utils/config";
import { getMonitorStatusDialogCfg } from "@/app/components/ip/monitor/statusDialog/utils/config";
import ScanBtn from "../scanBtn/index.vue";
import IpAllocateDialog from "../ipAllocateDialog/index.vue";
import ImportResInfoDialog from "../importResInfoDialog/index.vue";
import IpAccessTag from "../ipAccessTag/index.vue";
import IpBindingTag from "../ipBindingTag/index.vue";
import {
  ONLINE_STATUS,
  OFFLINE_STATUS,
  UNKNOWN_STATUS,
  NEVER_ONLINE_STATUS,
} from "../checkerboard/utils/config";
import {
  getTableConfig,
  getImportResInfoDialogConfig,
  getIpAllocateDialogConfig,
  getDefaultIpHistoryDialog,
  getDefaultLocationDialog,
  edgesToG6,
  nodesToG6,
} from "./utils/config";
import {
  queryList,
  exportResource,
  queryUpLinkTopology,
} from "./utils/request";

import { getLayoutMap } from "./utils/constant";
import { getQueryPage } from "../../utils/request";

export default {
  name: "SubnetCList",
  components: {
    ScanBtn,
    UploadExcel,
    IpAllocateDialog,
    ImportResInfoDialog,
    TopoBox,
    MonitorStatusDialog,
    IpAccessTag,
    IpBindingTag,
  },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
    ifOpenAutoScan: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      SOURCE_IP,
      ONLINE_STATUS,
      OFFLINE_STATUS,
      UNKNOWN_STATUS,
      NEVER_ONLINE_STATUS,
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      isDisplayJoinedMac: true,
      exportResourceLoading: false,
      importResInfoLoading: false,
      importResInfoDialogConfig: getImportResInfoDialogConfig(),
      ipAllocateDialogConfig: getIpAllocateDialogConfig(),
      ipHistoryDialog: getDefaultIpHistoryDialog(),
      locationDialog: getDefaultLocationDialog(),
      monitorStatusDialogCfg: getMonitorStatusDialogCfg(),
      currentSearchModel: null,
    };
  },
  computed: {
    subnet() {
      return this.node?.subnet;
    },
  },
  methods: {
    async loadPage(config) {
      config = JSON.parse(JSON.stringify(config));
      config.subnet = this.subnet;
      // 节点网段
      this.currentSearchModel = JSON.parse(JSON.stringify(config));
      if (this.subnet) {
        const { list, total } = await queryList(config);

        this.page = list;
        this.tableConfig.total = total;
      } else {
        const { list, total } = await getQueryPage({ data: config });

        this.page = list;
        this.tableConfig.total = total;
        // 全网段
      }
    },
    getStatusCls(ipStatus) {
      let cls = "";

      if (ipStatus === this.ONLINE_STATUS) {
        cls = "ip-online-column";
      } else if (
        [this.OFFLINE_STATUS, this.NEVER_ONLINE_STATUS].includes(ipStatus)
      ) {
        cls = "ip-offline-column";
      } else if ([this.UNKNOWN_STATUS].includes(ipStatus)) {
        cls = "ip-unknown-column";
      }

      return cls;
    },
    isResourceLabelLink(args = {}) {
      const { data } = args;
      const { metaClass } = data.row;
      const excludeMetas = ['ipDevice', 'unknownSwitch'];

      return Boolean(metaClass && !excludeMetas.includes(metaClass));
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
        // excludeMetas 是没有性能详情的资源类型，需要跳转到资源详情
        const excludeMetas = ["database", "middleware", "device"];
        const nullPerformanceDetail = excludeMetas.some((excludeMeta) =>
          this.__isMeta(data.row.metaClass, excludeMeta)
        );

        if (nullPerformanceDetail) {
          this.$toPage({
            name: "resourceView",
            params: {
              template: "resource",
              id: data.row.resourceId,
              meta: data.row.metaClass,
            },
          });
        } else {
          this.$toPage({
            name: "performanceDetail",
            params: { id: data.row.resourceId, meta: data.row.metaClass },
          });
        }
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    openIpAllocationDialog() {
      console.log("openIpAllocationDialog");
    },
    reload() {
      console.log("subnetCList reload");
      this.$refs.table.reloadData();
    },
    switchMacDisplay() {
      this.isDisplayJoinedMac = !this.isDisplayJoinedMac;
    },
    getDisplayMac(args = {}) {
      const { row } = args;
      const { macManufacturer, mac } = row;
      // mac地址厂商:Mac尾部信息，比如：00:11:22:33:44:55，就改为macManufacturer:33:44:55
      // 00:11:22:33:44:55:厂商
      if (this.isDisplayJoinedMac && macManufacturer && mac) {
        return `${macManufacturer}:${mac.slice(9)}`;
      }
      return mac;
    },
    async exportResource() {
      if (this.tableConfig.total > 10000) {
        const { action } = await this.$commonHiteConfirm({
          text: "最多导出10000条数据，确认导出吗?",
        });
        if (action === "cancel") return;
      }
      this.exportResourceLoading = true;

      await exportResource({
        config: this.currentSearchModel,
      });

      this.exportResourceLoading = false;
    },
    openImportResInfoDialog() {
      this.importResInfoDialogConfig.visible = true;
    },
    closeImportResInfoDialog() {
      this.importResInfoDialogConfig = getImportResInfoDialogConfig();
    },
    async openIpAllocateDialog(list) {
      this.ipAllocateDialogConfig.visible = true;
      this.ipAllocateDialogConfig.list = list;
    },
    closeIpAllocateDialog() {
      this.ipAllocateDialogConfig.visible = false;
    },
    openMonitorStatusDialog({ data }) {
      this.monitorStatusDialogCfg.visible = true;
      this.monitorStatusDialogCfg.ip = data.ip;
    },
    closeMonitorStatusDialog() {
      this.monitorStatusDialogCfg = getMonitorStatusDialogCfg();
    },
    async singleAllocate(row) {
      this.openIpAllocateDialog([row]);
    },
    async batchAllocate() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再进行IP分配",
          type: "warning",
        });
        return;
      }

      this.openIpAllocateDialog(selection);
    },
    handleAccessSwitchCommand(command) {
      if (command === "batchAccess") {
        this.batchAccess();
      } else if (command === "batchNonAccess") {
        this.batchNonAccess();
      }
    },
    access(data) {
      const ipList = data.map((item) => item.ip);
      return ipManagementService.addIpAccessToAll(ipList).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "新增准入成功",
            type: "success",
          });

          this.$refs.table.reloadData();
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    batchAccess() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再新增准入",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认新增准入吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.access(selection);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    singleAccess(row) {
      this.$hiteConfirm("确认新增准入吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.access([row]);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    nonAccess(data) {
      const ipList = data.map((item) => item.ip);
      return ipManagementService.deleteIpAccessToAll(ipList).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "解除准入成功",
            type: "success",
          });

          this.$refs.table.reloadData();
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    batchNonAccess() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再解除准入",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认解除准入吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.nonAccess(selection);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    singleNonAccess(row) {
      this.$hiteConfirm("确认解除准入吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.nonAccess([row]);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    handleBindingSwitchCommand(command) {
      if (command === "batchBind") {
        this.addSelectionToWhiteList();
      } else if (command === "batchUnbind") {
        this.batchMoveOut();
      }
    },
    addSelectionToWhiteList() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再绑定",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认绑定吗?", "提示", {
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
            message: "绑定成功",
            type: "success",
          });

          this.$refs.table.reloadData();
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    handleMoveInClick(row) {
      this.$hiteConfirm("确认绑定吗?", "提示", {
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
    batchMoveOut() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再解除绑定",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认解除绑定吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // const ipList = selection.map((item) => item.ip);
          this.moveOut(selection);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    singleMoveOut(row) {
      this.$hiteConfirm("确认解除绑定吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // this.moveIn([row.ip]);
          this.moveOut([row]);
        })
        .catch(() => {});
    },
    moveOut(data) {
      const ips = data.map((item) => item.ip);
      return ipManagementService.deleteWhiteListByIps(ips).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "解除绑定成功",
            type: "success",
          });

          this.$refs.table.reloadData();
        } else {
          this.$errorTip(res.message);
        }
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
    historyDialogClose() {
      this.ipHistoryDialog = getDefaultIpHistoryDialog();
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

      const { nodeList, linkList, res, message } = await queryUpLinkTopology(
        data,
        this
      );

      if (!res || res.status !== 200) {
        return this.$errorTip(message).finally(() =>
          this.locationDialogClose()
        );
      }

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
    start() {
      this.$emit("start");
    },
  },
};
