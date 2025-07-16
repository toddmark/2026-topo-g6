import Params from "./params.vue";
import { splitString, joinArray } from "@/utils/index";

export default {
  name: "RangeParams",
  components: { Params },
  model: {
    prop: ["value"],
    event: ["input"],
  },
  props: {
    value: {},
    data: {
      type: Object,
      default() {
        return {};
      },
    },
    columns: {
      type: Array,
      default() {
        return [];
      },
    },
  },
  data() {
    return {
      calcValue: [],
    };
  },
  watch: {
    value: {
      handler(val) {
        if (typeof val === "string") {
          this.calcValue = splitString({ data: val });
        }
      },
      immediate: true,
    },
    calcValue: {
      handler(val) {
        const value = joinArray({ data: val });
        this.$emit("input", value);
      },
      deep: true,
    },
  },
  methods: {},
};
