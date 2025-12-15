import TimelineChart from './timeline/index.vue'

export default {
  name: 'widgetChart',
  components: {
    TimelineChart,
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
      if(this.params.resourceClass != null && this.params.resourceClass != '') {
        this.settingData.resourceClass = this.params.resourceClass
      }
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = [this.params.resourceId]
      }
      if(this.params.alarmLevel != null && this.params.alarmLevel != '') {
        this.settingData.alarmLevel = this.params.alarmLevel
      }
      if(this.params.alarmType != null && this.params.alarmType != '') {
        this.settingData.alarmType = this.params.alarmType
      }
      if(this.params.recentRecoverInterval != null && this.params.recentRecoverInterval != '') {
        this.settingData.recentRecoverInterval = this.params.recentRecoverInterval
      }
      if(this.params.showRecentRecoverInterval != null && this.params.showRecentRecoverInterval != '') {
        this.settingData.showRecentRecoverInterval = this.params.showRecentRecoverInterval
      }
      if(this.params.metaList != null && this.params.metaList != '') {
        this.settingData.metaList = this.params.metaList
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
