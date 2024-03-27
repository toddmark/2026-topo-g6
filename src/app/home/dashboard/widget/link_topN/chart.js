
import TableChart from './table/index.vue'
import BarChart from './bar/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
  components: {
    TableChart,
    BarChart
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
      if(this.params.linkIds != null && this.params.linkIds != '') {
        this.settingData.linkIds = this.params.linkIds
      }
      if(this.params.showItems != null && this.params.showItems != '') {
        this.settingData.showItems = this.params.showItems
      }
      if(this.params.topN != null && this.params.topN != '') {
        this.settingData.topN = this.params.topN
      }
      if(this.params.orderItem != null && this.params.orderItem != '') {
        this.settingData.orderItem = this.params.orderItem
      }
      if(this.params.orderType != null && this.params.orderType != '') {
        this.settingData.orderType = this.params.orderType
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
      if(this.settingData.showType === '1') {
        this.$refs.table && this.$refs.table.refreshSize()
      } else if(this.settingData.showType === '2') {
        this.$refs.barChart && this.$refs.barChart.refreshSize()
      }
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  },
};
