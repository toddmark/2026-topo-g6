import { layoutOptions } from "@/app/components/topoBox/utils/constant";
import { alignOptions } from "./utils/config";

export default {
  name: "Tool",
  props: {
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      layoutOptions,
      layoutType: "",
      alignOptions,
      layoutOptions,
    };
  },
  methods: {
    clickToolItem(params = {}) {
      this.$emit("toolClick", params);
    },
    changeLayoutType(item) {
      this.layoutType = item.value;
      this.clickToolItem({ type: "layoutType", layoutType: item.value });
    },
  },
};
