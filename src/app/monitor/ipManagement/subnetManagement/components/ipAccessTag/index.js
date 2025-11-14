import { getValue2Label } from "./utils/config";

export default {
  name: "ipAccessTag",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      value2Label: getValue2Label(),
    };
  },
};
