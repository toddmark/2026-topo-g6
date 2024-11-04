import PlanInfo from "./components/plan/index.vue";

export default {
  name: "DiscoveryParamsDialog",
  components: { PlanInfo },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
