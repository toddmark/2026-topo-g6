import widgetService from '@/api/home/widget/widgetService.js';
import TableChart from './table/index.vue'

export default {
  name: 'widgetChart',
  components: {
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
      if(this.params.indicatorType != null && this.params.indicatorType != '') {
        this.settingData.indicatorType = this.params.indicatorType
      }
      if(this.params.indicators != null) {
        this.settingData.indicators = this.params.indicators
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