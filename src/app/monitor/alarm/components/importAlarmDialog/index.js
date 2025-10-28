import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { validJsonString } from "@/utils/validate";
import { importAlarm } from "./utils/request";

export default {
  name: "ImportAlarmDialog",
  components: { MonacoEditor },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "导入网络风暴告警",
    },
  },
  data() {
    return { cfmBtnLoading: false, script: "" };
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
    validate() {
      return validJsonString(this.script);
    },
    async confirm() {
      const valid = this.validate();

      if (!valid) {
        this.$error("请检查JSON格式");
        return;
      }

      const data = JSON.parse(this.script);
      this.cfmBtnLoading = true;
      const result = await importAlarm({ data });
      this.cfmBtnLoading = false;

      if (result.success) {
        this.$success("导入成功");
        this.$emit("import-success");
        this.close();
      } else {
        this.$error("导入失败");
      }
    },
  },
};
