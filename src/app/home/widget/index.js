import widgetService from '@/api/home/widget/widgetService.js';
import ResourceSetting from '@/app/home/dashboard/widget/resource/setting.vue'
import ResourceChart from '@/app/home/dashboard/widget/resource/chart.vue'
import device_statusSetting from '@/app/home/dashboard/widget/device_status/setting.vue'
import device_statusChart from '@/app/home/dashboard/widget/device_status/chart.vue'
import Concerned_indicatorsSetting from '@/app/home/dashboard/widget/concerned_indicators/setting.vue'
import Concerned_indicatorsChart from '@/app/home/dashboard/widget/concerned_indicators/chart.vue'
import PerformanceSetting from '@/app/home/dashboard/widget/performance/setting.vue'
import PerformanceChart from '@/app/home/dashboard/widget/performance/chart.vue'
import AlarmSetting from '@/app/home/dashboard/widget/alarm/setting.vue'
import AlarmChart from '@/app/home/dashboard/widget/alarm/chart.vue'
import Basic_infoSetting from '@/app/home/dashboard/widget/basic_info/setting.vue'
import Basic_infoChart from '@/app/home/dashboard/widget/basic_info/chart.vue'
import Host_hardwareSetting from '@/app/home/dashboard/widget/host_hardware/setting.vue'
import Host_hardwareChart from '@/app/home/dashboard/widget/host_hardware/chart.vue'
import Network_hardwareSetting from '@/app/home/dashboard/widget/network_hardware/setting.vue'
import Network_hardwareChart from '@/app/home/dashboard/widget/network_hardware/chart.vue'
import VlanSetting from '@/app/home/dashboard/widget/vlan/setting.vue'
import VlanChart from '@/app/home/dashboard/widget/vlan/chart.vue'
import Latest_samplingSetting from '@/app/home/dashboard/widget/latest_sampling/setting.vue'
import Latest_samplingChart from '@/app/home/dashboard/widget/latest_sampling/chart.vue'
import Port_tableSetting from '@/app/home/dashboard/widget/port_table/setting.vue'
import Port_tableChart from '@/app/home/dashboard/widget/port_table/chart.vue'
import TopNSetting from '@/app/home/dashboard/widget/topN/setting.vue'
import TopNChart from '@/app/home/dashboard/widget/topN/chart.vue'
import Alarm_statisticSetting from '@/app/home/dashboard/widget/alarm_statistic/setting.vue'
import Alarm_statisticChart from '@/app/home/dashboard/widget/alarm_statistic/chart.vue'
import Alarm_trendSetting from '@/app/home/dashboard/widget/alarm_trend/setting.vue'
import Alarm_trendChart from '@/app/home/dashboard/widget/alarm_trend/chart.vue'
import LldpSetting from '@/app/home/dashboard/widget/lldp/setting.vue'
import LldpChart from '@/app/home/dashboard/widget/lldp/chart.vue'
import Port_panelSetting from '@/app/home/dashboard/widget/port_panel/setting.vue'
import Port_panelChart from '@/app/home/dashboard/widget/port_panel/chart.vue'
import TopologySetting from '@/app/home/dashboard/widget/topology/setting.vue'
import TopologyChart from '@/app/home/dashboard/widget/topology/chart.vue'
import Link_topNSetting from '@/app/home/dashboard/widget/link_topN/setting.vue'
import Link_topNChart from '@/app/home/dashboard/widget/link_topN/chart.vue'
import Host_resource_last_samplingSetting from '@/app/home/dashboard/widget/host_resource_last_sampling/setting.vue'
import Host_resource_last_samplingChart from '@/app/home/dashboard/widget/host_resource_last_sampling/chart.vue'
import Subordinate_deviceSetting from '@/app/home/dashboard/widget/subordinate_device/setting.vue'
import Subordinate_deviceChart from '@/app/home/dashboard/widget/subordinate_device/chart.vue'
import HealthSetting from '@/app/home/dashboard/widget/health/setting.vue'
import HealthChart from '@/app/home/dashboard/widget/health/chart.vue'
import operational_overviewSetting from '@/app/home/dashboard/widget/operational_overview/setting.vue'
import operational_overviewChart from '@/app/home/dashboard/widget/operational_overview/chart.vue'
// import Webcam_screenSetting from '@/app/home/dashboard/widget/webcam_screen/setting.vue'
// import Webcam_screenChart from '@/app/home/dashboard/widget/webcam_screen/chart.vue'
import Device_backplateSetting from '@/app/home/dashboard/widget/device_backplate/setting.vue'
import Device_backplateChart from '@/app/home/dashboard/widget/device_backplate/chart.vue'

export default {
  name: 'widget',
  components: {
    ResourceSetting,
    ResourceChart,
    device_statusSetting,
    device_statusChart,
    Concerned_indicatorsSetting,
    Concerned_indicatorsChart,
    PerformanceSetting,
    PerformanceChart,
    AlarmSetting,
    AlarmChart,
    Basic_infoSetting,
    Basic_infoChart,
    Host_hardwareSetting,
    Host_hardwareChart,
    Network_hardwareSetting,
    Network_hardwareChart,
    VlanSetting,
    VlanChart,
    Latest_samplingSetting,
    Latest_samplingChart,
    Port_tableSetting,
    Port_tableChart,
    TopNSetting,
    TopNChart,
    Alarm_statisticSetting,
    Alarm_statisticChart,
    Alarm_trendSetting,
    Alarm_trendChart,
    LldpSetting,
    LldpChart,
    Port_panelSetting,
    Port_panelChart,
    TopologyChart,
    TopologySetting,
    Link_topNSetting,
    Link_topNChart,
    Host_resource_last_samplingSetting,
    Host_resource_last_samplingChart,
    Subordinate_deviceSetting,
    Subordinate_deviceChart,
    HealthSetting,
    HealthChart,
    operational_overviewSetting,
    operational_overviewChart,
    // Webcam_screenSetting,
    // Webcam_screenChart,
    Device_backplateSetting,
    Device_backplateChart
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
            { name: "preview", label: "预览", icon: "&#xe669;", permission: "index:widget:view", act: this.widgetPreview }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      dialogPreviewVisible: false,
      chartName: '',
      previewId: '',
      previewLabel: '',
      currStep: 'showSetting',
      dashboardType: 'dashboard',
      widgetNames: [
        'resource',
        'device_status',
        'concerned_indicators',
        'performance',
        'alarm',
        'basic_info',
        'host_hardware',
        'network_hardware',
        'vlan',
        'latest_sampling',
        'port_table',
        'topN',
        'alarm_statistic',
        'alarm_trend',
        'lldp',
        'port_panel',
        'topology',
        'link_topN',
        'host_resource_last_sampling',
        'health'
      ],
      chartData: null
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    widgetPreview({ id, name, label }) {
      this.previewId = id
      this.previewLabel = label
      this.chartName = name
      this.currStep = 'showSetting'
      this.dialogPreviewVisible = true
    },
    showChart() {
      if (this.currStep === 'showSetting') {
        this.$refs[this.chartName + 'Setting'].getForm(data => {
          if (!data) {
            return
          }
          this.chartData = data
          this.currStep = 'showChart'
        })
      } else {
        this.dialogPreviewVisible = false
      }
    }
  },
};
