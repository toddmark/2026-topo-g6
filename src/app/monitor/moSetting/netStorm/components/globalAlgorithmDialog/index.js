import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getGlobalStormAlgorithm, saveGlobalStormAlgorithm } from "./utils/request";

export default {
  name: "GlobalAlgorithmDialog",
  components: {
    MonacoEditor,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      script: "",
      loading: false,
      cfmBtnLoading: false,
    };
  },
  created() {
    this.getGlobalStormAlgorithm();
  },
  methods: {
    close() {
      this.$emit("close");
    },
    importFileChanged(file) {
      const reader = new FileReader();
      reader.onload = (file) => {
        try {
          const text = file.currentTarget.result;
          this.script = text;
        } catch (error) {
          this.$message.error("文件解析失败" + error);
        }
        this.$refs.upload.clearFiles();
      };
      reader.readAsText(file.raw, "UTF-8");
    },
    async getGlobalStormAlgorithm() {
      this.loading = true;
      const { success, data, message } = await getGlobalStormAlgorithm();
      this.loading = false;

      if (success) {
        this.script = data;
      } else {
        this.$errorTip(message);
      }
    },
    async saveGlobalStormAlgorithm() {
      this.cfmBtnLoading = true;
      const { success, message } = await saveGlobalStormAlgorithm({ script: this.script });
      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.close();
      } else {
        this.$errorTip(message);
      }
    },
  },
};
