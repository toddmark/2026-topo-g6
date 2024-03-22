import LineChart from './line/index.vue'
import {debounce} from "lodash";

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
      showChart: true,
      busy: false,
      resizeObserver: null
    }
  },
  created() {
    if (this.params != null && this.params != '') {
      if (this.params.timeRange != null && this.params.timeRange != '') {
        this.settingData.timeRange = this.params.timeRange
      }
      if (this.params.fewHours != null && this.params.fewHours != '') {
        this.settingData.fewHours = this.params.fewHours
      }
      if (this.params.dateTimeRange != null && this.params.dateTimeRange != '') {
        this.settingData.dateTimeRange = this.params.dateTimeRange
      }
      if (this.params.relate != null && this.params.relate != '') {
        this.settingData.relateResourceId = this.params.relate.id
        this.settingData.relateResourceClass = this.params.relate.metaClass
      }
      if (this.params.indicatorPageSelected != null) {
        this.settingData.indicatorPageSelected = this.params.indicatorPageSelected
      }
      if (this.settingData.indicatorPageSelected != null && this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.indicatorPageSelected.forEach(item => {
          item.resourceId = this.params.resourceId
        })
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
  computed: {},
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
