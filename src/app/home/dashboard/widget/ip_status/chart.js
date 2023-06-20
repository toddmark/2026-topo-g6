import widgetService from '@/api/home/widget/widgetService.js';
import ScatterChart from './scatter/index.vue'

export default {
  name: 'widgetChart',
  components: {
    ScatterChart,
  },
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      showChart: true
    }
  },
  created() {
  },
  computed: {
  },
  methods: {
    refreshChart() {
      this.showChart = false
      this.$nextTick(() => {
        this.showChart = true
      })
    }
  },
};