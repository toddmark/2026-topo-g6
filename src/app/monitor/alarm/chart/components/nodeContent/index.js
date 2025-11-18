import { getDeviceList } from "./utils/config";

export default {
  name: "NodeContent",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      list: [],
      unResponseCols: ["cpu", "inPkt", "outPkt", "outDiscard", "inDiscard"],
    };
  },
  created() {
    this.list = getDeviceList({ data: this.data, vm: this });
  },
  methods: {
    getConnectorColor(value) {
      return value ? "online-color" : "offline-color";
    },
  },
};
