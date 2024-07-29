import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { timeoutPromise } from "@/utils/index";
import { getUploadScriptTableConfig } from "../../utils/config";

export default {
  name: "UploadScript",
  components: { MonacoEditor },
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
      }),
    },
  },
  data() {
    return {
      tableConfig: getUploadScriptTableConfig({ vm: this }),
      nextBtnLoading: false,
    };
  },
  methods: {
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    prev() {
      this.$emit("prev");
    },
    async next() {
      if (!this.data.script.trim()) {
        return this.$message.warning("请在右侧输入脚本");
      }

      // 只为了loading效果
      this.nextBtnLoading = true;
      await timeoutPromise({ timeout: 1000 });
      this.nextBtnLoading = false;

      this.$emit("next");
    },
    uploadFile() {
      this.$refs.fileInput.click();
    },
    fileChange(e) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;

        this.data.script = content;
      };
      reader.readAsText(file);
    },
  },
};
