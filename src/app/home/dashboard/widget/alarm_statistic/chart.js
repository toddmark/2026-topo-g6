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
      if(this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if(this.params.chartType != null && this.params.chartType != '') {
        this.settingData.chartType = this.params.chartType
      }
      if(this.params.graphProps != null) {
        this.settingData.graphProps = this.params.graphProps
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