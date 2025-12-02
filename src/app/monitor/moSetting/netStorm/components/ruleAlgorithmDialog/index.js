import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getRuleStormAlgorithm, saveRuleStormAlgorithm } from "./utils/request";

export default {
  name: "RuleAlgorithmDialog",
  components: {
    MonacoEditor,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    ruleId: {
      type: [String, Number],
      default: "",
    },
  },
  data() {
    return {
      ruleData: {
        ruleScript: "",
      },
      loading: false,
      cfmBtnLoading: false,
    };
  },
  created() {
    this.getRuleStormAlgorithm();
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
          this.ruleData.ruleScript = text;
        } catch (error) {
          this.$message.error("文件解析失败" + error);
        }
        this.$refs.upload.clearFiles();
      };
      reader.readAsText(file.raw, "UTF-8");
    },
    async getRuleStormAlgorithm() {
      this.loading = true;
      const { success, data, message } = await getRuleStormAlgorithm({
        ruleId: this.ruleId,
      });
      this.loading = false;

      if (success) {
        this.ruleData = data;
      } else {
        this.$errorTip(message);
      }
    },
    async saveRuleStormAlgorithm() {
      const { ruleData } = this;

      this.cfmBtnLoading = true;
      const { success, message } = await saveRuleStormAlgorithm({ data: ruleData });
      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.$emit("save-success", { ruleData });
        this.close();
      } else {
        this.$errorTip(message);
      }
    },
  },
};
