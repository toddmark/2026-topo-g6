import widgetService from '@/api/home/widget/widgetService.js';
import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import ResourceMeta from '@/app/components/resourceMeta/index.vue'

export default {
  name: 'widgetChart',
  components: {
    BarChart,
    LineChart,
    PieChart,
    ResourceMeta,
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