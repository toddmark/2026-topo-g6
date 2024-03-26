import TableChart from './table/index.vue'
import BarChart from './bar/index.vue'
import Horizon_barChart from './horizon_bar/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
  components: {
    TableChart,
    BarChart,
    Horizon_barChart,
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
      showChart: false,
      busy: false,
    }
  },
  created() {
    if (this.params != null && this.params != '') {
      if (this.params.resourceClass != null && this.params.resourceClass != '') {
        this.settingData.resourceClass = this.params.resourceClass
      }
      if (this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceIds = this.params.resourceId + ''
      }
      if (this.params.indicator != null && this.params.indicator != '') {
        this.settingData.indicator = this.params.indicator
      }
      if (this.params.indicatorId != null && this.params.indicatorId != '') {
        this.settingData.indicatorId = this.params.indicatorId
      }
      if (this.params.metricsItemsPage != null && this.params.metricsItemsPage != '') {
        this.settingData.metricsItemsPage = this.params.metricsItemsPage
      }
      if (this.params.indicatorItem != null && this.params.indicatorItem != '') {
        this.settingData.indicatorItem = this.params.indicatorItem
      }
      if (this.params.orderItem != null && this.params.orderItem != '') {
        this.settingData.orderItem = this.params.orderItem
      }
      if (this.params.orderType != null && this.params.orderType != '') {
        this.settingData.orderType = this.params.orderType
      }
      if (this.params.topN != null && this.params.topN != '') {
        this.settingData.topN = this.params.topN
      }
      if (this.params.topN != null && this.params.topN != '') {
        this.settingData.topN = this.params.topN
      }
      if (this.params.showType != null && this.params.showType != '') {
        this.settingData.showType = this.params.showType
      }

    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshChart, 200);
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
  },
};
