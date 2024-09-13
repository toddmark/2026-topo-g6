import { getArray } from "@/utils/index";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import ScanTip from "../scanTip/index.vue";
import ImportDialog from "../importDialog/index.vue";
import IpAllocateDialog from "../ipAllocateDialog/index.vue";
import {
  getTableConfig,
  getImportDialogConfig,
  getIpAllocateDialogConfig,
} from "./utils/config";
import { queryList, exportResource } from "./utils/request";
import { formatList } from "./utils/index";

export default {
  name: "SubnetCList",
  components: { ScanTip, UploadExcel, ImportDialog, IpAllocateDialog },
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

      await exportResource({ data: { subnet: this.subnet } });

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
  },
};
