import { getTableConfig } from "./utils/config";

export default {
  name: "PortAliasDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "端口别名",
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    confirm() {
      const { list } = this;
      this.$emit("confirm", { list });
    },
  },
};
