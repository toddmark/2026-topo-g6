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
      if(this.params.resourceClass != null && this.params.resourceClass != '') {
        this.settingData.resourceClass = this.params.resourceClass
      }
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
      if(this.params.indicator != null) {
        this.settingData.indicator = this.params.indicator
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
