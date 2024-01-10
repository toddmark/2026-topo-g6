import widgetService from '@/api/home/widget/widgetService.js';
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