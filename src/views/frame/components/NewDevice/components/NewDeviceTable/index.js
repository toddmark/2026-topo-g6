import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ResourceDetailDialog from "@/app/components/resource/detailDialog/index.vue";
import {
  getByName,
  getResourceById,
} from "@/app/components/resource/imported/utils/request";
import SelectTopoDialog from "../SelectTopoDialog/index.vue";
import {
  getMessageTableConfig,
  getMonacoEditorConfig,
  getResourceListDialogCfg,
  getResourceDetailDialogCfg,
} from "./utils/config";
import { addResource } from "./utils/request";

export default {
  name: "NewDeviceTable",
  inheritAttrs: false,
  components: {
    MonacoEditorDialog,
    ResourceDetailDialog,
    SelectTopoDialog,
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
      } else if (type === 2) {
        return "skyblue-column";
      }
    },
    getStatusText(type) {
      if (type === 0) {
        return "成功";
      } else if (type === 1) {
        return "失败";
      } else if (type === 2) {
        return "资源已存在";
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

      const { name, dataId } = row;

      this.resourceDetailDialogCfg.loading = true;

      let success = false;
      let data = null;
      let message = "";

      const byNameResult = await getByName({ name });

      // 如果通过name获取到数据，则使用name，否则使用dataId
      if (byNameResult.success && byNameResult.data) {
        success = true;
        data = byNameResult.data;
      } else if (this.__isNotEmpty(dataId)) {
        const byIdResult = await getResourceById(dataId);

        success = byIdResult.success;
        data = byIdResult.data;
        message = byIdResult.message;
      }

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
      return this.$showResults({
        title: "失败原因",
        msgs: [row.reason],
        options: { top: "20vh" },
      });
    },
    async execAddQueue(params = {}) {
      const { selection = [] } = params;

      this.$emit("setLoading", { value: true });

      const ids = selection.map(({ id }) => id);
      const { success, message } = await addResource(ids);

      if (success) {
        this.$emit("setLoading", { value: false });
        this.$emit("refresh");
        this.$success("入库操作成功，请在入库日志中查看结果");
      } else {
        this.$errorTip(message);
      }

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
