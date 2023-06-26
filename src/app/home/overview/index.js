import dashboardService from '@/api/home/dashboard/dashboardService.js';
import widgetService from '@/api/home/widget/widgetService.js';
import ResourceDialog from '../dashboard/widget/resource/dialog.vue'
import ResourceChart from '../dashboard/widget/resource/chart.vue'
import Ip_statusDialog from '../dashboard/widget/ip_status/dialog.vue'
import Ip_statusChart from '../dashboard/widget/ip_status/chart.vue'
import { randomName } from '@/utils/index.js'
import { GridLayout, GridItem } from "vue-grid-layout"

export default {
  name: 'overview',
  props: {
    dashboardId: null,
    dashboardLabel: ""
  },
  components: {
    GridLayout,
    GridItem,
    ResourceDialog,
    ResourceChart,
    Ip_statusDialog,
    Ip_statusChart,
  },
  computed: {
  },
  data(){
    return {
      currItem: null,
      rowHeight: 50,
      widgets: [],
      boardId: this.dashboardId
    }
  },
  created() {
    console.log('this.boardId:', this.boardId);
    console.log('this.dashboardId:', this.dashboardId);
    this.init()
  },
  mounted() {
    const contextWidth = document.querySelector('.main-context').offsetWidth
    const scaleRatio = contextWidth / 1400
    this.rowHeight = Math.floor(scaleRatio * 50)
    window.addEventListener('resize', this.resize)
  },
  methods: {
    init() {
      if(this.boardId != null && this.boardId != '') {
        this.handleItem(this.boardId )
      }
    },
    handleItem(id) {
      dashboardService.queryDashboardById(id).then(res => {
        if(res.status == 200) {
          this.currItem = res.data
          if(this.currItem && this.currItem.widgets) {
            this.widgets = this.currItem.widgets
            for(let w of this.widgets){
              w.i = w.name + randomName(16);
              w.w = w.width
              w.h = w.height
            }
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    refreshWidget(item) {
      item.config.hasSetting && this.$refs[item.i][0].refreshChart()
    },
    resize() {
      this.$nextTick(() => {
        const contextWidth = document.querySelector('.main-context').offsetWidth
        const scaleRatio = contextWidth / 1400
        this.rowHeight = Math.floor(scaleRatio * 50)
      })
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  }
};