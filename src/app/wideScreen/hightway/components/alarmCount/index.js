import { formatNumber } from "./utils/index";

export default {
  name: "AlarmCount",
  props: {
    title: {
      type: String,
      default: "",
    },
    count: {
      type: [String, Number],
      default: 0,
    },
  },
  computed: {
    formattedCount() {
      return formatNumber(this.count);
    },
  },
};
