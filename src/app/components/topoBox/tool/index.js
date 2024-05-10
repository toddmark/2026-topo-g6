import { layoutOptions } from "../utils/constant";

export default {
  name: "Tool",
  data() {
    return {
      layoutOptions,
      eagleEyeSwitch: false,
      layoutType: "",
    };
  },
  methods: {
    clickToolItem(params = {}) {
      if (params.type === "eagleEye") {
        this.eagleEyeSwitch = !this.eagleEyeSwitch;
      }

      this.$emit("toolClick", params);
    },
    changeLayoutType(item) {
      this.layoutType = item.value;
      this.clickToolItem({ type: "layoutType", layoutType: item.value });
    },
  },
};
