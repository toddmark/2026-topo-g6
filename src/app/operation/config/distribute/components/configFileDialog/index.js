import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getConfigFileDialog } from "../../utils/config";

export default {
  name: "ConfigFileDialog",
  components: { MonacoEditor },
  props: {
    dialog: {
      type: Object,
      default: () => getConfigFileDialog(),
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
