import { getOfflineTimeOptions } from "./utils/config";

export default {
  name: "OfflineTimeSelect",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      default: 30,
    },
  },
  data() {
    return {
      options: getOfflineTimeOptions(),
    };
  },
  computed: {
    innerValue: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("change", val);
      },
    },
  },
};
