import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import TableChart from './table/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
  components: {
    BarChart,
    LineChart,
    PieChart,
    TableChart,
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
    if(this.params != null && this.params != '') {
      if(this.params.resource != null && this.params.resource != '') {
        this.settingData.resource = this.params.resource
      }
      if(this.params.chartType != null && this.params.chartType != '') {
        this.settingData.chartType = this.params.chartType
      }
      if(this.params.propertiesArr != null && this.params.propertiesArr != '') {
        this.settingData.propertiesArr = this.params.propertiesArr
      }
      if(this.params.graphProps != null) {
        this.settingData.graphProps = this.params.graphProps
      }
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 200);
  },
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
      } else if(this.settingData.chartType === 'table') {
        this.$refs.table && this.$refs.table.refreshSize()
      }
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  },
};
