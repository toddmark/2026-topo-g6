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
    ip: {
      type: String,
      default: "",
    },
    mac: {
      type: String,
      default: "",
    },
  },
  computed: {
    currentMac() {
      let currentMac = "";

      if (this.mac) {
        currentMac = `（${this.mac}）`;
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
