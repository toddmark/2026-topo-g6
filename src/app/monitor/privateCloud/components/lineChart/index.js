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
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      form: {
        // 86400000 = 24 * 60 * 60 * 1000
        dateRange: [new Date(Date.now() - 86400000), new Date()],
      },
      rules: {
        dateRange: [
          { required: true, message: "请选择时间范围", trigger: "change" },
        ],
      },
      myChart: null,
      // 当前时间
      pickerOptions: {
        disabledDate: (time) => {
          if (this.pickerMinDate) {
            const oneDay = 86400000; // 1 * 24 * 3600 * 1000
            const limitRange = oneDay; // 2天范围内可选
            let maxTime = this.pickerMinDate + limitRange;
            let minTime = this.pickerMinDate - limitRange;
            return (
              time.getTime() > maxTime ||
              time.getTime() < minTime ||
              time.getTime() > Date.now()
            );
          } else {
            return time.getTime() > Date.now();
          }
        },
        onPick: ({ maxDate, minDate }) => {
          this.pickerMinDate = minDate.getTime();
          if (maxDate) {
            this.pickerMinDate = "";
          }
        },
      },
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
    validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    async queryChart() {
      const valiResult = await this.validate();
      if (!valiResult) {
        return false;
      }

      const [beginTime, endTime] = this.form.dateRange;
      const params = {
        beginTime: beginTime.getTime(),
        endTime: endTime.getTime(),
      };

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
