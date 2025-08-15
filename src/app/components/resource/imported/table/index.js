import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ResourceDetailDialog from "@/app/components/resource/detailDialog/index.vue";
import { addResource } from "@/views/frame/components/NewDevice/components/NewDeviceTable/utils/request";
import { getByName } from "../utils/request";
import {
  getMessageTableConfig,
  getMonacoEditorConfig,
  getResourceListDialogCfg,
  getResourceDetailDialogCfg,
} from "./utils/config";

export default {
  name: "ImportedTable",
  inheritAttrs: false,
  components: {
    MonacoEditorDialog,
    ResourceDetailDialog,
  },
  data() {
    return {
      tableConfig: getMessageTableConfig({ vm: this }),
      monacoEditorConfig: getMonacoEditorConfig(),
      resourceListDialogCfg: getResourceListDialogCfg(),
      resourceDetailDialogCfg: getResourceDetailDialogCfg(),
    };
  },
  computed: {
    isDevMode() {
      return sessionStorage.getItem("devMode") === "devManager";
    },
  },
  methods: {
    reloadData() {
      this.$refs.mainTable.reloadData();
    },
    setPageNum({ pageNum }) {
      this.tableConfig.pageNum = pageNum;
    },
    setTotal({ total }) {
      this.tableConfig.total = total;
    },
    getStatusColor(type) {
      if (type === 0) {
        return "green-column";
      } else if (type === 1) {
        return "red-column";
      }
    },
    getStatusText(type) {
      if (type === 0) {
        return "成功";
      } else if (type === 1) {
        return "失败";
      }
    },
    openMonacoDialog({ row }) {
      const { label, ip } = row;
      let title = "";

      if (label) {
        title += `${label}`;
      }

      if (ip) {
        title += `(${ip})`;
      }

      this.monacoEditorConfig.title = title;
      this.monacoEditorConfig.text = JSON.stringify(row, null, 4);
      this.monacoEditorConfig.visible = true;
    },
    closeMonacoDialog() {
      this.monacoEditorConfig = getMonacoEditorConfig();
    },
    openResourceListDialog(row) {
      this.resourceListDialogCfg.visible = true;
      this.resourceListDialogCfg.list = row.subList;
    },
    closeResourceListDialog() {
      this.resourceListDialogCfg = getResourceListDialogCfg();
    },
    async openResourceDetailDialog(row) {
      if (this.resourceDetailDialogCfg.loading) return;

      const { name } = row;

      this.resourceDetailDialogCfg.loading = true;
      const { success, data, message } = await getByName({ name });
      this.resourceDetailDialogCfg.loading = false;

      if (!success || !data) {
        return this.$errorTip(success ? "资源已不存在" : message);
      }

      this.resourceDetailDialogCfg.visible = true;
      this.resourceDetailDialogCfg.meta = row.metaClass;
      this.resourceDetailDialogCfg.id = data.id;
      this.resourceDetailDialogCfg.label = row.label;
      this.resourceDetailDialogCfg.ip = row.ip;
    },
    closeResourceDetailDialog() {
      this.resourceDetailDialogCfg = getResourceDetailDialogCfg();
    },
    showReason(row) {
      return this.$showResults({ title: "失败原因", msgs: [row.reason] });
    },
    async execAddQueue(params = {}) {
      const { selection = [] } = params;

      this.$emit("setLoading", { value: true });

      const ids = selection.map(({ id }) => id);
      const { success, message } = await addResource(ids);

      if (success) {
        this.$emit("setLoading", { value: false });
        this.$success("入库操作成功，请在入库日志中查看结果");
      } else {
        this.$errorTip(message);
      }

      // 由于入库是异步的，500ms后触发logImport
      setTimeout(() => {
        this.$emit("logImport");
      }, 500);

      this.$emit("setLoading", { value: false });
    },
    // 链路入库
    async addResource(args = {}) {
      const { action } = await this.$commonHiteConfirm({
        text: "是否需要将资源入库?",
      });

      if (action !== "confirm") return;

      const { selection = [] } = args;
      this.execAddQueue({ selection });
    },
    async add(args = {}) {
      const { selection = [] } = args;

      if (selection.length === 0) {
        return this.$warn("请选择资源");
      }

      this.addResource({ selection });
    },
    singleAdd(row) {
      this.add({ selection: [row] });
    },
  },
};
