export default {
  name: "ToolCard",
  props: {
    selectedTool: {
      type: Object,
      default: () => null,
    },
    tool: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
  },
  computed: {
    cls() {
      const selectedToolName = this.selectedTool?.name;
      return {
        selected: selectedToolName === this.tool.name,
      };
    },
  },
  methods: {
    handleClick() {
      const { tool } = this;
      this.$emit("click", { tool });
    },
    handleDblClick() {
      console.log("handleDblClick")
      const { tool } = this;
      this.$emit("dblclick", { tool });
    },
  },
};
