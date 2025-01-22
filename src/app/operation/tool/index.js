import { queryTools } from "./utils/request";
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import {
  getDefaultConfig,
  name2Config,
} from "@/app/components/protocols/utils/config";
import toolCard from "./components/toolCard/index.vue";

export default {
  name: "OperationTool",
  components: {
    toolsDialog,
    toolCard,
  },
  data() {
    return {
      loading: false,
      tools: [],
      selectedTool: null,
      act: getDefaultConfig(),
    };
  },
  created() {
    this.loading = true;

    this.queryTools().finally(() => {
      if (this.tools.length > 0) {
        this.selectedTool = this.tools[0];
      }

      this.loading = false;
    });
  },
  methods: {
    async queryTools() {
      const { success, data: tools, message } = await queryTools();

      if (!success) {
        return this.$errorTip(message);
      }

      this.tools = tools;
    },
    handleClick({ tool }) {
      this.selectedTool = tool;
    },
    handleDblClick({ tool }) {
      const config = name2Config(tool.name);
      if (!config) return;

      config.tool.label = tool.label;
      config.visible = true;
      this.act = config;
    },
  },
};
