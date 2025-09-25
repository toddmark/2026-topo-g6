import RealTimeChart from "@/app/monitor/alarm/chart/realTimeChart.vue";
import HistoryChart from "@/app/monitor/alarm/chart/components/historyChart/index.vue";

export default {
  name: "PerfAlarmChartDialog",
  components: {
    RealTimeChart,
    HistoryChart,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    // 是否展示“实时数据”选项
    isShowRealTime: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      timeRangeForm: {
        dateTimeRange: null,
      },
      form: {
        timeRange: "1",
        beginTime: null,
        endTime: null,
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
      isShowHistoryChart: true,
    };
  },
  computed: {
    isShowRealTimeChart() {
      const timeValues = [this.form.beginTime, this.form.endTime];
      return timeValues.every((v) => this.__isEmptyStrOrNull(v));
    },
  },
  created() {
    if (this.form.timeRange !== "custom") {
      this.computeTime(this.form.timeRange);
    }
  },
  methods: {
    close() {
      this.$emit("close");
    },
    timeRangeChange(val) {
      if (val != "custom") {
        this.timeRangeForm.dateTimeRange = null;
        this.computeTime(val);
      }
    },
    computeTime(val) {
      if (val === "1") {
        const times = new Date();
        this.form.beginTime = times.getTime() - 86400000;
        this.form.endTime = times.getTime();
      } else if (val === "7") {
        const times = new Date();
        this.form.beginTime = times.getTime() - 86400000 * 7;
        this.form.endTime = times.getTime();
      } else if (val === "30") {
        const times = new Date();
        this.form.beginTime = times.getTime() - 86400000 * 30;
        this.form.endTime = times.getTime();
      } else if (val === "realTime") {
        this.form.beginTime = null;
        this.form.endTime = null;
      }
    },
    datePickerChange(val) {
      this.form.beginTime =
        this.timeRangeForm.dateTimeRange && this.timeRangeForm.dateTimeRange[0]
          ? new Date(this.timeRangeForm.dateTimeRange[0]).getTime()
          : null;
      this.form.endTime =
        this.timeRangeForm.dateTimeRange && this.timeRangeForm.dateTimeRange[1]
          ? new Date(this.timeRangeForm.dateTimeRange[1]).getTime()
          : null;
    },
  },
};
