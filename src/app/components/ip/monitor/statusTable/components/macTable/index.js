import { getTableConfig } from "./utils/config";

export default {
  name: "MacTable",
  props: {
    statusData: {
      type: Object,
      default: () => ({}),
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    currentMac() {
      let currentMac = "";

      if (this.list[0]) {
        currentMac = `（${this.list[0].mac}）`;
      }

      return currentMac;
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
    };
  },
};
