import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getArray } from "@/utils/index";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import TopoBox from "@/app/components/topoBox/index.vue";
import { executeAnimation } from "@/app/components/topoBox/utils/index";
import ScanTip from "../scanTip/index.vue";
import ImportDialog from "../importDialog/index.vue";
import IpAllocateDialog from "../ipAllocateDialog/index.vue";
import {
  getTableConfig,
  getImportDialogConfig,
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
import { formatList } from "./utils/index";
import { getLayoutMap } from "./utils/constant";

export default {
  name: "SubnetCList",
  components: { ScanTip, UploadExcel, ImportDialog, IpAllocateDialog, TopoBox },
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
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      exportResourceLoading: false,
      importResourceLoading: false,
      importDialogConfig: getImportDialogConfig(),
      ipAllocateDialogConfig: getIpAllocateDialogConfig(),
      ipHistoryDialog: getDefaultIpHistoryDialog(),
      locationDialog: getDefaultLocationDialog(),
      loadPageConfig: null,
    };
  },
  computed: {
    subnet() {
      return this.node.subnet;
    },
  },
  methods: {
    async loadPage(config) {
      config = JSON.parse(JSON.stringify(config));
      config.subnet = this.subnet;
      this.loadPageConfig = JSON.parse(JSON.stringify(config));

      const { list, total } = await queryList(config);

      this.page = list;
      this.tableConfig.total = total;
    },
    getStatusCls(data) {
      let cls = "";

      if (data.row.ipStatus === "1") {
        cls = "green-column";
      } else if (data.row.ipStatus === "0") {
        cls = "red-column";
      } else if (data.row.ipStatus === "-1") {
        cls = "unknown-column";
      }

      return cls;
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
    openIpAllocationDialog() {
      console.log("openIpAllocationDialog");
    },
    reload() {
      console.log("subnetCList reload");
      this.$refs.table.reloadData();
    },
    async exportResource() {
      this.exportResourceLoading = true;

      await exportResource({
        config: this.loadPageConfig,
      });

      this.exportResourceLoading = false;
    },
    async importSuccess(data) {
      const results = getArray(data.results);
      const formatedList = formatList(results);

      if (formatedList.length === 0) {
        return this.$warn("至少存在1条设置资源名称的数据");
      }

      this.importResourceLoading = true;
      this.importDialogConfig.list = formatedList;
      this.importDialogConfig.visible = true;
      this.importResourceLoading = false;
    },
    closeImportDialog() {
      this.importDialogConfig = getImportDialogConfig();
    },
    async openIpAllocateDialog(list) {
      this.ipAllocateDialogConfig.visible = true;
      this.ipAllocateDialogConfig.list = list;
    },
    closeIpAllocateDialog() {
      this.ipAllocateDialogConfig.visible = false;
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
  },
};
