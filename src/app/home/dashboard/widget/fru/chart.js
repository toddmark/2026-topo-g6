import ListChart from './list/index.vue'

export default {
  name: 'widgetChart',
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
      busy: false
    }
  },
  created() {
    if(this.params != null && this.params != '') {
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
      if(this.params.layout != null && this.params.layout != '') {
        this.settingData.layout = this.params.layout
      }
      if(this.params.fruType != null && this.params.fruType != '') {
        this.settingData.fruType = this.params.fruType
      }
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
    }
  },
};