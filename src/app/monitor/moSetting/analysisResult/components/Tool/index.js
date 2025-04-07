export default {
  name: "Tool",
  props: {},
  data() {
    return {
      eagleEyeSwitch: true,
    };
  },
  methods: {
    clickToolItem(params = {}) {
      if (params.type === "eagleEye") {
        this.eagleEyeSwitch = !this.eagleEyeSwitch;
      }

      this.$emit("toolClick", params);
    },
  },
};
