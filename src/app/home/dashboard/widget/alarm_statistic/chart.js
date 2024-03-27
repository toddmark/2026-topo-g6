import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins:[onSizeChanged],
  components: {
    BarChart,
    LineChart,
    PieChart,
    resourceMeta,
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
      if (this.params.graphProps != null) {
        this.settingData.graphProps = this.params.graphProps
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
      if(this.settingData.chartType === 'bar') {
        this.$refs.barChart && this.$refs.barChart.refreshSize()
      } else if(this.settingData.chartType === 'pie') {
        this.$refs.pieChart && this.$refs.pieChart.refreshSize()
      } else if(this.settingData.chartType === 'line') {
        this.$refs.lineChart && this.$refs.lineChart.refreshSize()
      }
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  }
};
