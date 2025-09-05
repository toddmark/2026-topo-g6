import PieChart from "./pie/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js";

export default {
  name: "widgetChart",
  mixins: [onSizeChanged],
  components: {
    PieChart,
    resourceMeta,
  },
  props: {
    settingData: {
      type: Object,
    },
    params: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      showChart: true,
      busy: false,
    };
  },
  created() {
    if (this.params != null && this.params != "") {
      if (this.params.resource != null && this.params.resource != "") {
        this.settingData.resource = this.params.resource;
      }
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 200);
  },
  methods: {
    refreshChart() {
      this.showChart = false;
      this.$nextTick(() => {
        this.showChart = true;
      });
    },
    refreshSize() {
      this.$refs.pieChart && this.$refs.pieChart.refreshSize();
    },
    isBusy(val) {
      this.busy = val;
      this.$emit("isBusy", val);
    },
  },
};
