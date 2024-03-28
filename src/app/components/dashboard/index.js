import dashboardService from '@/api/home/dashboard/dashboardService.js';
import ResourceChart from '@/app/home/dashboard/widget/resource/chart.vue'
import device_statusChart from '@/app/home/dashboard/widget/device_status/chart.vue'
import Concerned_indicatorsChart from '@/app/home/dashboard/widget/concerned_indicators/chart.vue'
import PerformanceChart from '@/app/home/dashboard/widget/performance/chart.vue'
import AlarmChart from '@/app/home/dashboard/widget/alarm/chart.vue'
import Basic_infoChart from '@/app/home/dashboard/widget/basic_info/chart.vue'
import Host_hardwareChart from '@/app/home/dashboard/widget/host_hardware/chart.vue'
import Network_hardwareChart from '@/app/home/dashboard/widget/network_hardware/chart.vue'
import VlanChart from '@/app/home/dashboard/widget/vlan/chart.vue'
import Latest_samplingChart from '@/app/home/dashboard/widget/latest_sampling/chart.vue'
import Port_tableChart from '@/app/home/dashboard/widget/port_table/chart.vue'
import TopNChart from '@/app/home/dashboard/widget/topN/chart.vue'
import Alarm_statisticChart from '@/app/home/dashboard/widget/alarm_statistic/chart.vue'
import Alarm_trendChart from '@/app/home/dashboard/widget/alarm_trend/chart.vue'
import LldpChart from '@/app/home/dashboard/widget/lldp/chart.vue'
import Port_panelChart from '@/app/home/dashboard/widget/port_panel/chart.vue'
import TopologyChart from '@/app/home/dashboard/widget/topology/chart.vue'
import Link_topNChart from '@/app/home/dashboard/widget/link_topN/chart.vue'
import Host_resource_last_samplingChart from '@/app/home/dashboard/widget/host_resource_last_sampling/chart.vue'
import Subordinate_deviceChart from '@/app/home/dashboard/widget/subordinate_device/chart.vue';
import HealthChart from '@/app/home/dashboard/widget/health/chart.vue';
import Operational_overviewChart from '@/app/home/dashboard/widget/operational_overview/chart.vue'
import Webcam_screenChart from '@/app/home/dashboard/widget/webcam_screen/chart.vue'
import Device_backplateChart from '@/app/home/dashboard/widget/device_backplate/chart.vue'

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
    type: {}
  },
  components: {
    GridLayout,
    GridItem,
    ResourceChart,
    device_statusChart,
    Concerned_indicatorsChart,
    PerformanceChart,
    AlarmChart,
    Basic_infoChart,
    Host_hardwareChart,
    Network_hardwareChart,
    VlanChart,
    Latest_samplingChart,
    Port_tableChart,
    TopNChart,
    Alarm_statisticChart,
    Alarm_trendChart,
    LldpChart,
    Port_panelChart,
    TopologyChart,
    Link_topNChart,
    Host_resource_last_samplingChart,
    Subordinate_deviceChart,
    HealthChart,
    Operational_overviewChart,
    Webcam_screenChart,
    Device_backplateChart
  },
  computed: {
  },
  data() {
    return {
      dashboardType: this.type,
      currItem: null,
      rowHeight: 10,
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
  },
  watch: {
    dashboardName(v) {
      this.boardName = v
      this.init()
    }
  },
  activated() {
    this.showWdList = true
  },
  deactivated() {
    this.showWdList = false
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
                this.$set(w, 'zoom', false)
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    refreshWidget(item) {
      if (item.config.hasSetting && !item.busy) {
        this.$refs[item.i][0].refreshChart()
      }
    },
    isBusy(item, val) {
      this.$set(item, 'busy', val)
    },
    zoomWidget(item) {
      item.zoom = !item.zoom
      const ele = document.querySelectorAll('.widget-item' + item.i)
      if(ele && ele.length > 0) {
        ele.forEach(e => {
          e.parentNode.removeChild(e)
        })
      }
      if(item.zoom) {
        let dashboardContainer = document.querySelector('.performance-detail')
        if(!dashboardContainer) {
          dashboardContainer = document.querySelector('#dm'+ this.dashboardMetaId)
        }
        dashboardContainer.appendChild(ele[0])
      } else {
        const gridItem = document.querySelector('#grid-item' + item.i)
        gridItem.appendChild(ele[0])
      }
    }
  }
};
