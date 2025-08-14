import { getTableConfig, getProperties } from "./utils/config";

export default {
  name: "IpTable",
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
  data() {
    return {
      tableConfig: getTableConfig(),
      properties: getProperties(),
    };
  },
  computed: {
    currentIp() {
      let currentIp = "";

      if (this.ip) {
        currentIp = `（${this.ip}）`;
      }

      return currentIp;
    },
  },
  methods: {
    getStatusColor(state) {
      let cls = "";

      if (state === 1) {
        cls = "green-column";
      } else if (state === 0) {
        cls = "red-column";
      } else if (state === -1) {
        cls = "unknown-column";
      }

      return cls;
    },
    getStatusText(state) {
      let text = "";

      if (state === 1) {
        text = "连接";
      } else if (state === 0) {
        text = "断开";
      } else if (state === -1) {
        text = "未知";
      }

      return text;
    },
  },
};
