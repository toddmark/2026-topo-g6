
import TableChart from './table/index.vue'
import BarChart from './bar/index.vue'
import { debounce } from "lodash";

export default {
  name: 'widgetChart',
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
      resizeObserver:null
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
    this.watchSize()
  },
  beforeDestroy() {
    if(this.resizeObserver){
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
      if(!this.resizeObserver) {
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
