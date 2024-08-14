import { layoutOptions } from "@/app/components/topoBox/utils/constant";

export default {
  name: "Tool",
  data() {
    return {
      layoutOptions,
      layoutType: "",
    };
  },
  methods: {
    clickToolItem(params = {}) {
      this.$emit("toolClick", params);
    },
  },
};
