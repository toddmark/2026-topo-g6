import ScatterChart from './scatter/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
  components: {
    ScatterChart,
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
      if(this.params.effectIpType != null && this.params.effectIpType != '') {
        this.settingData.effectIpType = this.params.effectIpType
      }
      if(this.params.includeList != null && this.params.includeList != '') {
        this.settingData.includeList = this.params.includeList
      }
      if(this.params.excludeList != null && this.params.excludeList != '') {
        this.settingData.excludeList = this.params.excludeList
      }
      if(this.params.showByType != null && this.params.showByType != '') {
        this.settingData.showByType = this.params.showByType
      }
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 200);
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
    refreshSize() {
      this.$refs.scatterChart && this.$refs.scatterChart.refreshSize()
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    }
  },
};