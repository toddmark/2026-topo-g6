import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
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
    next() {
      if (!this.data.script.trim()) {
        return this.$message.warning("请在右侧输入脚本");
      }

      this.$emit("next");
    },
  },
};
