import PanelChart from './panel/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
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
      showChart: false,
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
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshChart, 200);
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
  },
};