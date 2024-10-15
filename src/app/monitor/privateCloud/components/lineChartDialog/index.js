import * as echarts from "echarts";
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js";
import { queryChart } from "./utils/request";
import { getEchartsOptions } from "./utils/index";

export default {
  name: "LineChartDialog",
  mixins: [onThemeChanged],
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "",
    },
    resourceType: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      dialogLoading: false,
      data: [],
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
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart();
      this.queryChart();
    });
  },
  beforeDestroy() {
    this.disposeChart();
  },
  methods: {
    initChart() {
      this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
    },
    disposeChart() {
      if (this.myChart) {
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
    close() {
      this.$emit("close");
    },
    disabledDate(time) {
      // 禁用当前日期之后的日期
      return time.getTime() > Date.now().getTime();
    },
    disabledTime(date, type) {
      const currentDate = new Date();
      if (date.getTime() < currentDate.getTime()) {
        return {
          disabledHours: () => [],
          disabledMinutes: () => [],
          disabledSeconds: () => [],
        };
      }

      if (type === "start") {
        return {
          disabledHours: this.getDisabledHours,
          disabledMinutes: this.getDisabledMinutes,
          disabledSeconds: this.getDisabledSeconds,
        };
      }

      if (type === "end") {
        const selectedStart = this.selectedDateRange[0];
        // 如果选择的结束时间比开始时间早，则不禁用
        if (selectedStart && date.getTime() > selectedStart.getTime()) {
          return {
            disabledHours: () => [],
            disabledMinutes: () => [],
            disabledSeconds: () => [],
          };
        }
        return {
          disabledHours: this.getDisabledHours,
          disabledMinutes: this.getDisabledMinutes,
          disabledSeconds: this.getDisabledSeconds,
        };
      }
    },
    getDisabledHours() {
      const currentHour = Date.now().getHours();
      return this.range(currentHour + 1, 23);
    },
    getDisabledMinutes(selectedHour) {
      const currentHour = Date.now().getHours();
      const currentMinute = Date.now().getMinutes();

      if (selectedHour === currentHour) {
        return this.range(currentMinute + 1, 59);
      }
      return [];
    },
    getDisabledSeconds(selectedHour, selectedMinute) {
      const currentHour = Date.now().getHours();
      const currentMinute = Date.now().getMinutes();
      const currentSecond = Date.now().getSeconds();

      if (selectedHour === currentHour && selectedMinute === currentMinute) {
        return this.range(currentSecond + 1, 59);
      }
      return [];
    },
    range(start, end) {
      const result = [];
      for (let i = start; i <= end; i++) {
        result.push(i);
      }
      return result;
    },
  },
};
