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
        dateRange: (() => {
          const now = new Date();
          const startOfToday = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            0,
            0,
            0
          );
          const endOfToday = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59
          );
          return [startOfToday, endOfToday];
        })(),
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
          const now = new Date();
          const endOfToday = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59
          );
          return time.getTime() > endOfToday.getTime(); // 禁止选择今天 23:59:59 之后的日期
        },
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              // 3600 * 1000 * 24 * 7
              const aWeek = 604800000;
              start.setTime(start.getTime() - aWeek);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              // 3600 * 1000 * 24 * 30
              const aMonth = 2592000000;
              start.setTime(start.getTime() - aMonth);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              // 3600 * 1000 * 24 * 30 * 3
              const threeMonths = 7776000000;
              start.setTime(start.getTime() - threeMonths);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近六个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              // 3600 * 1000 * 24 * 30 * 6
              const sixMonths = 15552000000;
              start.setTime(start.getTime() - sixMonths);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一年",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              // 3600 * 1000 * 24 * 30 * 12
              const aYear = 31104000000;
              start.setTime(start.getTime() - aYear);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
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
