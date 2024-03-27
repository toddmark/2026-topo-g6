import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import onSizeChanged from "@/app/home/dashboard/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins:[onSizeChanged],
  components: {
    BarChart,
    LineChart,
    PieChart,
    resourceMeta,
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
      if (this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if (this.params.chartType != null && this.params.chartType != '') {
        this.settingData.chartType = this.params.chartType
      }
      if (this.params.graphProps != null) {
        this.settingData.graphProps = this.params.graphProps
      }
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart,this.refreshChart,200);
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
  }
};
