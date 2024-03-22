import TableChart from './table/index.vue'
import { debounce } from "lodash";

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
    },
    dashboardType: {
      type: String
    }
  },
  data() {
    return {
      showChart: true,
      busy: false,
      resizeObserver: null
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
      if(this.params.indicator != null) {
        this.settingData.indicator = this.params.indicator
      }
      if(this.params.indicatorItem != null) {
        this.settingData.indicatorItem = this.params.indicatorItem
      }
      if(this.params.orderItem != null) {
        this.settingData.orderItem = this.params.orderItem
      }
      if(this.params.orderType != null) {
        this.settingData.orderType = this.params.orderType
      }
      if(this.params.isPage != null) {
        this.settingData.isPage = this.params.isPage
      }
      if(this.params.defaultPageSize != null) {
        this.settingData.defaultPageSize = this.params.defaultPageSize
      }
    }
  },
  mounted() {
    this.watchSize()
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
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
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
    watchSize() {
      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(items => {
          items.forEach(() => {
            this.resetSize()
          })
        });
        this.$nextTick(() => {
          this.resizeObserver.observe(this.$refs.widgetChart);
        })
      }
    },
    resetSize: debounce(function () {
      this.refreshChart()
    }, 200),
  },
};
