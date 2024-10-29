import * as echarts from "echarts";
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import { queryChart } from "./utils/request";
import { getEchartsOptions } from "./utils/index";

export default {
  name: "LineChart",
  props: {
    resourceType: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      default: "",
    },
    dateRange: {
      type: Array,
      default: () => [Date.now() - 3600000, Date.now()],
    },
  },
  data() {
    return {
      myChart: null,
      observerUtil: new ResizeObserverUtil(),
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.refresh();

      this.observerUtil.addResizeListener({
        dom: this.$refs.chart,
        handler: () => this.myChart?.resize(),
      });

      window.addEventListener("themeChange", this.refresh);
    });
  },
  beforeDestroy() {
    this.disposeChart();
    this.observerUtil.removeResizeListener();
    window.removeEventListener("themeChange", this.refresh);
  },
  methods: {
    refresh() {
      this.disposeChart();
      this.initChart();
      this.queryChart();
    },
    initChart() {
      this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
    },
    disposeChart() {
      if (this.myChart) {
        this.myChart.clear();
        this.myChart.dispose();
        this.myChart = null;
      }
    },
    async queryChart() {
      const [beginTime, endTime] = this.dateRange;
      const params = { beginTime, endTime };

      this.dialogLoading = true;

      const { success, data, message } = await queryChart({ params });

      if (success) {
        const { resourceType, name } = this;
        const options = getEchartsOptions({
          vm: this,
          data,
          resourceType,
          name,
        });
        this.myChart.setOption(options, true);
      } else {
        this.$errorTip(message);
      }

      this.dialogLoading = false;
    },
  },
};
