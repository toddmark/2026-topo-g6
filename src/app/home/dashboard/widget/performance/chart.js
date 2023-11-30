import widgetService from '@/api/home/widget/widgetService.js';
import LineChart from './line/index.vue'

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
      showChart: true
    }
  },
  created() {
    if(this.params != null && this.params != '') {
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
      if(this.params.indicatorPageSelected != null) {
        this.settingData.indicatorPageSelected = this.params.indicatorPageSelected
      }
      if(this.settingData.indicatorPageSelected != null && this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.indicatorPageSelected.forEach(item => {
          item.resourceId = this.params.resourceId
        })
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