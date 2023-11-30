import widgetService from '@/api/home/widget/widgetService.js';
import Resource from './resource/widgetDetail.vue'
import device_status from './device_status/widgetDetail.vue'
import Performance from './performance/widgetDetail.vue'
import Alarm from './alarm/widgetDetail.vue'
import Concerned_indicators from './concerned_indicators/widgetDetail.vue'
import Memory from './memory/widgetDetail.vue'
import Basic_info from './basic_info/widgetDetail.vue'
import Host_hardware from './host_hardware/widgetDetail.vue'
import Network_hardware from './network_hardware/widgetDetail.vue'
import Vlan from './vlan/widgetDetail.vue'
import Latest_sampling from './latest_sampling/widgetDetail.vue'
import Port_table from './port_table/widgetDetail.vue'
import TopN from './topN/widgetDetail.vue'
import Alarm_statistic from './alarm_statistic/widgetDetail.vue'
import Alarm_trend from './alarm_trend/widgetDetail.vue'
import Port_panel from './port_panel/widgetDetail.vue'
import Lldp from './lldp/widgetDetail.vue'
import Link_topN from './link_topN/widgetDetail.vue'
import Topology from "../dashboard/widget/topology/dialog.vue"

export default {
  name: 'widget',
  components: {
    Resource,
    device_status,
    Performance,
    Alarm,
    Concerned_indicators,
    Memory,
    Basic_info,
    Host_hardware,
    Network_hardware,
    Vlan,
    Latest_sampling,
    Port_table,
    TopN,
    Alarm_statistic,
    Alarm_trend,
    Port_panel,
    Lldp,
    Link_topN,
    Topology
  },
  computed: {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "null",
        columns: [
          { name: "label", label: "面板名称", width: 120 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "version", label: "版本", width: 80 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        operation: {
          width: 60,
          actions: [
            { name: "preview", label: "预览", icon: "&#xe656;", permission: "index:widget:view", act: this.widgetPreview }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      dialogPreviewVisible: false,
      chartName: '',
      previewId: '',
      currStep: 'showChart'
    }
  },
  created() {
  },
  methods: {
    getWidgetList(config) {
      widgetService.queryWidgetList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    widgetPreview({ id, name }) {
      this.previewId = id
      this.chartName = name
      this.currStep = 'showChart'
      this.dialogPreviewVisible = true
    },
    showChart() {
      if (this.currStep === 'showChart') {
        if (this.chartName === 'resource') {
          this.$refs.resource.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.resource.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'device_status') {
          this.$refs.device_status.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.device_status.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'performance') {
          this.$refs.performance.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.performance.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'concerned_indicators') {
          this.$refs.concerned_indicators.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.concerned_indicators.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'alarm') {
          this.$refs.alarm.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.alarm.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'memory') {
          this.$refs.memory.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.memory.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'basic_info') {
          this.$refs.basic_info.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.basic_info.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'host_hardware') {
          this.$refs.host_hardware.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.host_hardware.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'network_hardware') {
          this.$refs.network_hardware.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.network_hardware.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'vlan') {
          this.$refs.vlan.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.vlan.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'latest_sampling') {
          this.$refs.latest_sampling.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.latest_sampling.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'port_table') {
          this.$refs.port_table.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.port_table.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'topN') {
          this.$refs.topN.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.topN.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'alarm_statistic') {
          this.$refs.alarm_statistic.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.alarm_statistic.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'alarm_trend') {
          this.$refs.alarm_trend.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.alarm_trend.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'lldp') {
          this.$refs.lldp.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.lldp.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'port_panel') {
          this.$refs.port_panel.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.port_panel.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'link_topN') {
          this.$refs.link_topN.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.link_topN.showChart()
            this.currStep = 'closeChart'
          })
        } else if (this.chartName === 'topology') {
          this.$refs.topology.getForm(data => {
            if (!data) {
              return
            }
            this.$refs.topology.showChart()
            this.currStep = 'closeChart'
          })
        }
      } else {
        this.currStep = 'closeChart'
        this.dialogPreviewVisible = false
      }
    }
  },
};
