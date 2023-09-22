import widgetService from '@/api/home/widget/widgetService.js';
import LineChart from './line/index.vue'
import BarChart from './bar/index.vue'
import Horizon_barChart from './horizon_bar/index.vue'
import PieChart from './pie/index.vue'
import TableChart from './table/index.vue'

export default {
  name: 'widgetChart',
  components: {
    LineChart,
    BarChart,
    Horizon_barChart,
    PieChart,
    TableChart,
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
      if(this.params.resourceClass != null && this.params.resourceClass != '') {
        this.settingData.resourceClass = this.params.resourceClass
      }
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
      if(this.params.timeRange != null && this.params.timeRange != '') {
        this.settingData.timeRange = this.params.timeRange
      }
      if(this.params.beginTime != null && this.params.beginTime != '') {
        this.settingData.beginTime = this.params.beginTime
      }
      if(this.params.endTime != null && this.params.endTime != '') {
        this.settingData.endTime = this.params.endTime
      }
      if(this.params.fewHours != null && this.params.fewHours != '') {
        this.settingData.fewHours = this.params.fewHours
      }
      if(this.params.dateTimeRange != null && this.params.dateTimeRange != '') {
        this.settingData.dateTimeRange = this.params.dateTimeRange
      }
      if(this.params.indicatorPageSelected != null) {
        this.settingData.indicatorPageSelected = this.params.indicatorPageSelected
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