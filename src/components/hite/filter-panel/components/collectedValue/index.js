import params from "./params.vue";
import rangeParams from "./rangeParams.vue";

export default {
  name: "CollectedValue",
  components: {
    params,
    rangeParams,
  },
  props: {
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
    readonly: {
      type: Boolean,
      default() {
        return false;
      },
    },
  },
  data() {
    return {};
  },
};
