import LineChart from './line/index.vue'
import { debounce } from "lodash";

export default {
  name: 'widgetChart',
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
      busy: false
    }
  },
  created() {
    if(this.params != null && this.params != '') {
      if(this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if(this.params.chartType != null && this.params.chartType != '') {
        this.settingData.chartType = this.params.chartType
      }
      if(this.params.graphProps != null && this.params.graphProps != '') {
        this.settingData.graphProps = this.params.graphProps
      }
      if(this.params.timeRange != null && this.params.timeRange != '') {
        this.settingData.timeRange = this.params.timeRange
      }
      if(this.params.fewHours != null && this.params.fewHours != '') {
        this.settingData.fewHours = this.params.fewHours
      }
      if(this.params.dateTimeRange != null && this.params.dateTimeRange != '') {
        this.settingData.dateTimeRange = this.params.dateTimeRange
      }

    }
  },
  mounted() {
    this.watchSize()
  },
  computed: {
  },
  methods: {
    refreshChart() {
      this.showChart = false
      this.$nextTick(() => {
        this.showChart = true
      })
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
    watchSize() {
      const resizeObserver = new ResizeObserver(items=> {
        items.forEach(() => {
          this.resetSize()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.widgetChart) return;
        resizeObserver.observe(this.$refs.widgetChart);
      })
    },
    resetSize: debounce(function () {
      this.refreshChart()
    }, 200),
  },
};