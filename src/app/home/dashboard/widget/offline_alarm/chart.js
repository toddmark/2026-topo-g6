import ListChart from './list/index.vue'
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins:[onSizeChanged],
  components: {
    ListChart,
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
    if (this.params != null && this.params != '') {
      if (this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if (this.params.duration != null && this.params.duration != '') {
        this.settingData.duration = this.params.duration
      }
      if (this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 200);
  },
  computed: {},
  methods: {
    refreshChart() {
      this.showChart = false
      this.$nextTick(() => {
        this.showChart = true
      })
    },
    refreshSize() {
      this.$refs.listChart && this.$refs.listChart.refreshSize()
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  },
};
