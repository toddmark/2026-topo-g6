import dashboardService from '@/api/home/dashboard/dashboardService.js';
import ResourceDialog from '@/app/home/dashboard/widget/resource/dialog.vue'
import ResourceChart from '@/app/home/dashboard/widget/resource/chart.vue'
import device_statusDialog from '@/app/home/dashboard/widget/device_status/dialog.vue'
import device_statusChart from '@/app/home/dashboard/widget/device_status/chart.vue'
import Concerned_indicatorsDialog from '@/app/home/dashboard/widget/concerned_indicators/dialog.vue'
import Concerned_indicatorsChart from '@/app/home/dashboard/widget/concerned_indicators/chart.vue'
import PerformanceDialog from '@/app/home/dashboard/widget/performance/dialog.vue'
import PerformanceChart from '@/app/home/dashboard/widget/performance/chart.vue'
import AlarmDialog from '@/app/home/dashboard/widget/alarm/dialog.vue'
import AlarmChart from '@/app/home/dashboard/widget/alarm/chart.vue'
import MemoryDialog from '@/app/home/dashboard/widget/memory/dialog.vue'
import MemoryChart from '@/app/home/dashboard/widget/memory/chart.vue'
import Basic_infoDialog from '@/app/home/dashboard/widget/basic_info/dialog.vue'
import Basic_infoChart from '@/app/home/dashboard/widget/basic_info/chart.vue'
import Host_hardwareDialog from '@/app/home/dashboard/widget/host_hardware/dialog.vue'
import Host_hardwareChart from '@/app/home/dashboard/widget/host_hardware/chart.vue'
import Network_hardwareDialog from '@/app/home/dashboard/widget/network_hardware/dialog.vue'
import Network_hardwareChart from '@/app/home/dashboard/widget/network_hardware/chart.vue'
import VlanDialog from '@/app/home/dashboard/widget/vlan/dialog.vue'
import VlanChart from '@/app/home/dashboard/widget/vlan/chart.vue'
import Latest_samplingDialog from '@/app/home/dashboard/widget/latest_sampling/dialog.vue'
import Latest_samplingChart from '@/app/home/dashboard/widget/latest_sampling/chart.vue'
import Port_tableDialog from '@/app/home/dashboard/widget/port_table/dialog.vue'
import Port_tableChart from '@/app/home/dashboard/widget/port_table/chart.vue'
import TopNDialog from '@/app/home/dashboard/widget/topN/dialog.vue'
import TopNChart from '@/app/home/dashboard/widget/topN/chart.vue'
import Alarm_statisticDialog from '@/app/home/dashboard/widget/alarm_statistic/dialog.vue'
import Alarm_statisticChart from '@/app/home/dashboard/widget/alarm_statistic/chart.vue'
import Alarm_trendDialog from '@/app/home/dashboard/widget/alarm_trend/dialog.vue'
import Alarm_trendChart from '@/app/home/dashboard/widget/alarm_trend/chart.vue'
import LldpDialog from '@/app/home/dashboard/widget/lldp/dialog.vue'
import LldpChart from '@/app/home/dashboard/widget/lldp/chart.vue'
import Port_panelDialog from '@/app/home/dashboard/widget/port_panel/dialog.vue'
import Port_panelChart from '@/app/home/dashboard/widget/port_panel/chart.vue'
import TopologyDialog from '@/app/home/dashboard/widget/topology/dialog.vue'
import TopologyChart from '@/app/home/dashboard/widget/topology/chart.vue'
import Link_topNDialog from '@/app/home/dashboard/widget/link_topN/dialog.vue'
import Link_topNChart from '@/app/home/dashboard/widget/link_topN/chart.vue'
import Host_resource_last_samplingDialog from '@/app/home/dashboard/widget/host_resource_last_sampling/dialog.vue'
import Host_resource_last_samplingChart from '@/app/home/dashboard/widget/host_resource_last_sampling/chart.vue'
import { randomName } from '@/utils/index.js'
import { GridLayout, GridItem } from "vue-grid-layout"

export default {
  name: 'dashboardMeta',
  props: {
    dashboardName: null,
    inSight: {
      type: Boolean,
      default: true
    },
    params: {
      type: Object,
      default: null
    },
  },
  components: {
    GridLayout,
    GridItem,
    ResourceDialog,
    ResourceChart,
    device_statusDialog,
    device_statusChart,
    Concerned_indicatorsDialog,
    Concerned_indicatorsChart,
    PerformanceDialog,
    PerformanceChart,
    AlarmDialog,
    AlarmChart,
    MemoryDialog,
    MemoryChart,
    Basic_infoDialog,
    Basic_infoChart,
    Host_hardwareDialog,
    Host_hardwareChart,
    Network_hardwareDialog,
    Network_hardwareChart,
    VlanDialog,
    VlanChart,
    Latest_samplingDialog,
    Latest_samplingChart,
    Port_tableDialog,
    Port_tableChart,
    TopNDialog,
    TopNChart,
    Alarm_statisticDialog,
    Alarm_statisticChart,
    Alarm_trendDialog,
    Alarm_trendChart,
    LldpDialog,
    LldpChart,
    Port_panelDialog,
    Port_panelChart,
    TopologyDialog,
    TopologyChart,
    Link_topNDialog,
    Link_topNChart,
    Host_resource_last_samplingDialog,
    Host_resource_last_samplingChart,
  },
  computed: {
  },
  data() {
    return {
      currItem: null,
      rowHeight: 50,
      widgets: [],
      boardName: this.dashboardName,
      dashboardMetaId: randomName(12),
      showWdList: true,
    }
  },
  created() {
    this.init()
  },
  mounted() {
    const contextWidth = document.querySelector('#dm' + this.dashboardMetaId).offsetWidth
    const scaleRatio = contextWidth / 1400
    this.rowHeight = Math.floor(scaleRatio * 50)
    window.addEventListener('resize', this.resize)
  },
  watch: {
    dashboardName(v) {
      this.boardName = v
      this.init()
    }
  },
  activated() {
    this.showWdList = true
    this.$nextTick(() => {
      const contextWidth = document.querySelector('#dm' + this.dashboardMetaId).offsetWidth
      const scaleRatio = contextWidth / 1400
      this.rowHeight = Math.floor(scaleRatio * 50)
      window.addEventListener('resize', this.resize)
    })
  },
  deactivated() {
    this.showWdList = false
    window.removeEventListener('resize', this.resize)
  },
  methods: {
    init() {
      if (this.boardName != null && this.boardName != '') {
        this.handleItem(this.boardName)
      }
    },
    handleItem(name) {
      dashboardService.queryDashboardByName(name).then(res => {
        if (res.status == 200) {
          if (res.data) {
            this.currItem = res.data
            if (this.currItem && this.currItem.widgets) {
              this.widgets = this.currItem.widgets
              for (let w of this.widgets) {
                Object.assign(w.config, this.config)
                w.i = w.name + randomName(16);
                this.$set(w, 'w', w.width)
                this.$set(w, 'h', w.height)
              }
            }
          } else {
            this.$message({
              message: '仪表盘被删除',
              type: 'warning',
            });
            return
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
        const contextWidth = document.querySelector('#dm' + this.dashboardMetaId).offsetWidth
        const scaleRatio = contextWidth / 1400
        this.rowHeight = Math.floor(scaleRatio * 50)
      })
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  }
};
