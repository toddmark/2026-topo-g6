import widgetService from '@/api/home/widget/widgetService.js';
import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import ResourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetChart',
  components: {
    BarChart,
    LineChart,
    PieChart,
    ResourceMeta,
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
      showChart: true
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
      if(this.params.showLegend != null) {
        this.settingData.showLegend = this.params.showLegend
      }
    }
  },
  computed: {
  },
  methods: {
    refreshChart() {
      this.showChart = false
      this.$nextTick(() => {
        this.showChart = true
      })
    }
  },
};