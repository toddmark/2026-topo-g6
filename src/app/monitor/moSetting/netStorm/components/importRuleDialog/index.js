import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { validJsonString } from "@/utils/validate";
import { importRule, importZip } from "./utils/request";

export default {
  name: "ImportRuleDialog",
  components: { MonacoEditor },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "导入网络风暴规则",
    },
  },
  data() {
    return { loading: false, cfmBtnLoading: false, script: "" };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    importFileChanged(file) {
      // 判断上传的文件是否为zip文件，使用后缀名判断
      if (file.name.endsWith(".zip")) {
        this.uploadZip({ file });
      } else {
        this.parseOtherFile({ file });
      }
    },
    async uploadZip(args = {}) {
      const { file } = args;

      // 调用上传接口
      const formData = new FormData();
      formData.append("file", file.raw);

      this.loading = true;

      const { success, message = "导入失败" } = await importZip(formData);

      this.loading = false;

      if (success) {
        this.$success("导入成功");
        this.close();
      } else {
        this.$error(message);
        this.$refs.upload.clearFiles();
      }
    },
    parseOtherFile(args = {}) {
      const { file } = args;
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

      this.cfmBtnLoading = true;
      const newRule = JSON.parse(this.script);
      const { success, message = "导入失败" } = await importRule(newRule);
      this.cfmBtnLoading = false;

      if (success) {
        this.$success("导入成功");
        this.close();
      } else {
        this.$error(message);
      }
    },
  },
};
