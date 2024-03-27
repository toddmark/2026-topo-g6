import LineChart from './line/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins:[onSizeChanged],
  components: {
    LineChart,
  },
  props: {
    settingData: {
      type: Object
    },
    params: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      showChart: true,
      busy: false,
    }
  },
  created() {
    if (this.params != null && this.params != '') {
      if (this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if (this.params.chartType != null && this.params.chartType != '') {
        this.settingData.chartType = this.params.chartType
      }
      if (this.params.graphProps != null && this.params.graphProps != '') {
        this.settingData.graphProps = this.params.graphProps
      }
      if (this.params.timeRange != null && this.params.timeRange != '') {
        this.settingData.timeRange = this.params.timeRange
      }
      if (this.params.fewHours != null && this.params.fewHours != '') {
        this.settingData.fewHours = this.params.fewHours
      }
      if (this.params.dateTimeRange != null && this.params.dateTimeRange != '') {
        this.settingData.dateTimeRange = this.params.dateTimeRange
      }

    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 200);
  },
  computed: {},
  methods: {
    refreshChart() {
      this.showChart = false
      this.$nextTick(() => {
        this.showChart = true
      })
    },
    refreshSize() {
      this.$refs.lineChart && this.$refs.lineChart.refreshSize()
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  },
};
