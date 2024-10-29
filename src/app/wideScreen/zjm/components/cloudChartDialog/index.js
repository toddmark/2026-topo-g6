import LineChart from "../lineChart/index.vue";

export default {
  name: "CloudChartDialog",
  components: { LineChart },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "",
    },
    dateRange: {},
    resourceType: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      default: "",
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
