import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ResourceDetailDialog from "@/app/components/resource/detailDialog/index.vue";
import { getByName } from "@/app/components/resource/imported/utils/request";
import {
  getMessageTableConfig,
  getMonacoEditorConfig,
  getResourceListDialogCfg,
  getResourceDetailDialogCfg,
} from "./utils/config";

export default {
  name: "ImportedNewDeviceTable",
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
        return this.$errorTip(success?'资源已不存在':message);
      }

      this.resourceDetailDialogCfg.visible = true;
      this.resourceDetailDialogCfg.meta = row.metaClass;
      this.resourceDetailDialogCfg.id = data.id;
    },
    closeResourceDetailDialog() {
      this.resourceDetailDialogCfg = getResourceDetailDialogCfg();
    },
    showReason(row) {
      return this.$showResults({ title: "失败原因", msgs: [row.reason] });
    },
  },
};
