import { ALL, HIDDEN } from "./utils/constant";

export default {
  name: "HiddenSwitch",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
      type: Boolean,
      default: HIDDEN,
    },
  },
  watch: {
    value: {
      handler(val) {
        this.val = val;
      },
      immediate: true,
    },
  },
  data() {
    return {
      val: HIDDEN,
      ALL,
      HIDDEN,
    };
  },
  methods: {
    clickItem(params) {
      const { val } = params;
      let newVal = null;

      if (val === this.ALL) {
        newVal = this.HIDDEN;
      } else {
        newVal = this.ALL;
      }

      this.$emit("change", newVal);
    },
  },
};
