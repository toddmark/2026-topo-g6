import { getTableConfig } from "./utils/config";

export default {
  name: "ImportFailedDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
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
  },
};
