import PanelChart from './panel/index.vue'
import { debounce } from "lodash";

export default {
  name: 'widgetChart',
  components: {
    PanelChart,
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
      busy: false
    }
  },
  created() {
    if(this.params != null && this.params != '') {
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
      if(this.params.showSpace != null && this.params.showSpace != '') {
        this.settingData.showSpace = this.params.showSpace
      }
    }
  },
  mounted() {
    this.watchSize()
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
      const resizeObserver = new ResizeObserver(items=> {
        items.forEach(() => {
          this.resetSize()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.widgetChart) return;
        resizeObserver.observe(this.$refs.widgetChart);
      })
    },
    resetSize: debounce(function () {
      this.refreshChart()
    }, 200),
  },
};