import * as echarts from "echarts";
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js";
import { getOption } from "./utils/index";
import totalJson from "./image.json";

export default {
  name: "StatusCircle",
  mixins: [onSizeChanged, formatTargetUnit],
  props: {
    title: {
      type: String,
      default: "",
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      myChart: null,
      imageJson: {
        jsonData: totalJson,
      },
    };
  },
  computed: {
    total() {
      return this.data.reduce((accumulator, currentValue) => {
        return accumulator + currentValue.value;
      }, 0);
    },
  },
  watch: {
    data: {
      handler(val) {
        this.init();
      },
    },
  },
  mounted() {
    this.init();
    this.$watchSizeChanged(this.$refs.chart, this.refreshSize, 200);
  },
  beforeDestroy() {
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },
  methods: {
    init() {
      if (!this.$refs.chart) {
        return;
      }

      if (!this.myChart) {
        this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
      }

      const option = getOption({ data: this.data });

      this.myChart.setOption(option);
    },
    refreshSize() {
      this.myChart && this.myChart.resize();
    },
  },
};
