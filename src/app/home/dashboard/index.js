import dashboardService from '@/api/home/dashboard/dashboardService.js';
import widgetService from '@/api/home/widget/widgetService.js';
import ResourceSetting from './widget/resource/setting.vue'
import ResourceChart from './widget/resource/chart.vue'
import device_statusSetting from './widget/device_status/setting.vue'
import device_statusChart from './widget/device_status/chart.vue'
import Concerned_indicatorsSetting from './widget/concerned_indicators/setting.vue'
import Concerned_indicatorsChart from './widget/concerned_indicators/chart.vue'
import PerformanceSetting from './widget/performance/setting.vue'
import PerformanceChart from './widget/performance/chart.vue'
import AlarmSetting from './widget/alarm/setting.vue'
import AlarmChart from './widget/alarm/chart.vue'
import Basic_infoSetting from './widget/basic_info/setting.vue'
import Basic_infoChart from './widget/basic_info/chart.vue'
import Host_hardwareSetting from './widget/host_hardware/setting.vue'
import Host_hardwareChart from './widget/host_hardware/chart.vue'
import Network_hardwareSetting from './widget/network_hardware/setting.vue'
import Network_hardwareChart from './widget/network_hardware/chart.vue'
import VlanSetting from './widget/vlan/setting.vue'
import VlanChart from './widget/vlan/chart.vue'
import Latest_samplingSetting from './widget/latest_sampling/setting.vue'
import Latest_samplingChart from './widget/latest_sampling/chart.vue'
import Port_tableSetting from './widget/port_table/setting.vue'
import Port_tableChart from './widget/port_table/chart.vue'
import TopNSetting from './widget/topN/setting.vue'
import TopNChart from './widget/topN/chart.vue'
import Alarm_statisticSetting from './widget/alarm_statistic/setting.vue'
import Alarm_statisticChart from './widget/alarm_statistic/chart.vue'
import Alarm_trendSetting from './widget/alarm_trend/setting.vue'
import Alarm_trendChart from './widget/alarm_trend/chart.vue'
import LldpSetting from './widget/lldp/setting.vue'
import LldpChart from './widget/lldp/chart.vue'
import Port_panelSetting from './widget/port_panel/setting.vue'
import Port_panelChart from './widget/port_panel/chart.vue'
import TopologySetting from './widget/topology/setting.vue'
import TopologyChart from './widget/topology/chart.vue'
import Link_topNSetting from './widget/link_topN/setting.vue'
import Link_topNChart from './widget/link_topN/chart.vue'
import Host_resource_last_samplingSetting from './widget/host_resource_last_sampling/setting.vue'
import Host_resource_last_samplingChart from './widget/host_resource_last_sampling/chart.vue'
import Subordinate_deviceSetting from './widget/subordinate_device/setting.vue';
import Subordinate_deviceChart from './widget/subordinate_device/chart.vue';
import HealthSetting from './widget/health/setting.vue';
import HealthChart from './widget/health/chart.vue';
import { randomName } from '@/utils/index.js'
import { GridLayout, GridItem } from "vue-grid-layout"

export default {
  name: 'dashboard',
  components: {
    GridLayout,
    GridItem,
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
    HealthChart
  },
  props: {
    type: {}
  },
  data() {
    return {
      dashboardType: this.type,
      dashboardList: [],
      activeId: null,
      currItem: null,
      dialogAddDashboardVisible: false,
      dialogAddWidgetVisible: false,
      addForm: {
        label: '',
        type: this.dashboardType
      },
      addRules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      rowHeight: 50,
      widgets: [],
      currWidget: {},
      state: 'view',
      renameId: null,
      renameLabel: '',
      widgetTableConfig: {
        selectMode: "single",
        columns: [
          { name: "label", label: "面板名称", width: 120 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "version", label: "版本", width: 80 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      widgetPage: [],
      dialogSettingWidgetVisible: false,
      isUnfold: true, // 是否展开状态
      switchIcon: 'to-left',
      renameLock: false,
      showWdList: true,
      beChanged: false,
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
      selectedWidget: null,
      copyItem: null,
    }
  },
  created() {
    this.getDashboardList().then(() => {
      if (this.dashboardList && this.dashboardList.length > 0) {
        this.handleItem(this.dashboardList[0].id)
      }
    })
  },
  mounted() {
    const contextWidth = this.$refs.mainContext.offsetWidth
    const scaleRatio = contextWidth / 1400
    this.rowHeight = Math.floor(scaleRatio * 50)
    window.addEventListener('resize', this.resize)
  },
  activated() {
    this.showWdList = true
    this.$nextTick(() => {
      const contextWidth = this.$refs.mainContext.offsetWidth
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
    getDashboardList() {
      return dashboardService.queryAllDashboard(this.dashboardType).then(res => {
        if (res.status == 200) {
          this.dashboardList = res.data
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      })
    },
    getWidgetList(config) {
      widgetService.queryWidgetList(config).then(res => {
        if (res.status == 200) {
          this.widgetPage = res.data.rows
          this.widgetTableConfig.total = res.data.total
          this.selectedWidget = null
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getItem(id) {
      if (this.beChanged) {
        this.$confirm('有数据未保存，确认继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.handleItem(id)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.handleItem(id)
      }
    },
    handleItem(id) {
      // 每次实例初始化时，都清除上一次的tooltip
      const tooltipDoms = document.getElementsByClassName('port-detail-tooltip')
      if (tooltipDoms && tooltipDoms.length > 0) {
        const tooltipDomsLen = tooltipDoms.length
        for (let i = tooltipDomsLen - 1; i >= 0; i--) {
          tooltipDoms[i].parentNode.removeChild(tooltipDoms[i])
        }
      }
      this.activeId = id
      dashboardService.queryDashboardById(this.activeId).then(res => {
        if (res.status == 200) {
          this.currItem = res.data
          if (this.currItem && this.currItem.widgets) {
            this.widgets = this.currItem.widgets
            for (let w of this.widgets) {
              this.$set(w, 'i', w.name + randomName(16))
              this.$set(w, 'w', w.width)
              this.$set(w, 'h', w.height)
            }
          }
          this.beChanged = false
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addDashboard() {
      this.addForm = {
        label: '',
        type: this.dashboardType
      }
      this.dialogAddDashboardVisible = true
    },
    editDashboard() {
      this.state = 'edit'
    },
    goback() {
      if (this.beChanged) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.state = 'view'
          this.handleItem(this.activeId)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.state = 'view'
        this.handleItem(this.activeId)
      }
    },
    save() {
      if (this.currItem && this.currItem.widgets) {
        this.widgets = this.currItem.widgets
        for (let w of this.widgets) {
          w.width = w.w
          w.height = w.h
        }
      }
      dashboardService.editDashboard(this.currItem).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          this.beChanged = false
          this.handleItem(this.currItem.id)
        } else {
          // this.$message({
          //   message: '保存失败:'+res.message,
          //   type: 'error'
          // });
          this.$errorTip('保存失败:' + res.message);
        }
      })
    },
    addWidget() {
      this.dialogAddWidgetVisible = true
    },
    closeDialogAddWidget() {
      this.selectedWidget = null
      this.dialogAddWidgetVisible = false
      this.widgetTableConfig.pageNum = 1
    },
    copyWidget(item) {
      let maxY = 0
      this.widgets.forEach(w => {
        if (maxY < w.y) {
          maxY = w.y
        }
      })
      this.copyItem = {
        x: 0,
        y: maxY,
        width: 12,
        w: 12,
        height: 8,
        h: 8,
        i: item.name + randomName(16),
        name: item.name,
        showLabel: item.showLabel,
        label: item.label,
        frequency: item.frequency,
        config: {
          ...item.config
        }
      }
      this.$nextTick(() => {
        this.dialogSettingWidgetVisible = true
      })
    },
    confirmAddWidget() {
      if (this.selectedWidget == null) {
        this.$message({
          message: '请选择面板',
          type: 'warning'
        });
        return
      }
      let maxY = 0
      this.widgets.forEach(w => {
        if (maxY < w.y) {
          maxY = w.y
        }
      })
      this.copyItem = {
        x: 0,
        y: maxY,
        width: 12,
        w: 12,
        height: 8,
        h: 8,
        i: this.selectedWidget.name + randomName(16),
        name: this.selectedWidget.name,
        showLabel: '1',
        label: this.selectedWidget.label,
        frequency: -1,
        config: {
          ...this.selectedWidget,
          hasSetting: false
        }
      }
      this.dialogAddWidgetVisible = false
      this.widgetTableConfig.pageNum = 1
      this.$nextTick(() => {
        this.dialogSettingWidgetVisible = true
      })
    },
    renameDashboard(item) {
      this.renameId = item.id
      this.renameLabel = item.label
    },
    rename(item) {
      if (this.renameLabel == null || this.renameLabel == '') {
        this.$message({
          message: '请输入仪表盘名称',
          type: 'warning'
        });
        return
      }
      if (!this.renameLock) {
        this.renameLock = true
        item.label = this.renameLabel
        dashboardService.renameDashboard(item).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '修改名称成功',
              type: 'success'
            });
            this.renameLock = false
            this.renameLock = ''
            this.getDashboardList()
          } else {
            this.renameLock = false
            // this.$message({
            //   message: '修改名称失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('修改名称失败:' + res.message);
          }
          this.renameId = null
        })
      }
    },
    unRename(item) {
      this.renameLabel = ''
      this.renameId = null
    },
    delDashboard(item) {
      if (item.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        dashboardService.delDashboard([item.id]).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.getDashboardList().then(() => {
              if (this.dashboardList && this.dashboardList.length > 0) {
                this.handleItem(this.dashboardList[0].id)
              } else {
                this.currItem = null
                this.activeId = null
                this.widgets = []
              }
            })
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    dialogDel() {
      this.dialogAddDashboardVisible = false
    },
    dialogAdd() {
      this.$refs.addDashboardForm.validate(async valid => {
        if (valid) {
          dashboardService.addDashboard(this.addForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '新增成功',
                type: 'success'
              });
              this.dialogAddDashboardVisible = false
              this.getDashboardList()
              this.handleItem(res.data)
              this.state = 'edit'
            } else {
              // this.$message({
              //   message: '新增失败:'+res.message,
              //   type: 'error'
              // });
              this.$errorTip('新增失败:' + res.message);
            }
          })
        } else {
          return false
        }
      })
    },
    refreshWidget(item) {
      if (item.config.hasSetting && !item.busy) {
        this.$refs[item.i][0].refreshChart()
      }
    },
    settingWidget(item) {
      this.copyItem = item
      this.copyItem.nopush = true
      this.dialogSettingWidgetVisible = true
    },
    confirmSettingWidget() {
      this.$refs[this.copyItem.name + 'Setting'].getForm(data => {
        if (!data) {
          return
        }
        const nopush = this.copyItem.nopush
        Reflect.deleteProperty(this.copyItem, 'nopush')
        this.currWidget = this.copyItem
        this.currWidget.showLabel = data.showLabel
        this.currWidget.label = data.label
        this.currWidget.frequency = data.frequency
        this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
        this.currWidget.config.hasSetting = true
        if (!nopush) {
          this.widgets.push(this.currWidget)
        }
        this.copyItem = null
        this.dialogSettingWidgetVisible = false
      })

      this.beChanged = true
    },
    closeSettingWidgetDialog() {
      this.copyItem = null
      this.dialogSettingWidgetVisible = false
    },
    delWidget(item) {
      const index = this.widgets.findIndex(w => w.i === item.i)
      if (index >= 0) {
        this.widgets.splice(index, 1)
        this.beChanged = true
      }
    },
    resize() {
      if (this.$route.name !== 'dashboard') {
        return
      }
      this.$nextTick(() => {
        const contextWidth = this.$refs.mainContext.offsetWidth
        const scaleRatio = contextWidth / 1400
        this.rowHeight = Math.floor(scaleRatio * 50)
      })
    },
    chartResizedEvent(i) {
      // this.$refs[i][0] && this.$refs[i][0].refreshChart()
      this.beChanged = true
    },
    chartMoveEvent() {
      this.beChanged = true
    },
    closeLeft() {
      this.isUnfold = !this.isUnfold
      this.switchIcon = this.isUnfold ? 'to-left' : 'to-right'
    },
    isBusy(item, val) {
      this.$set(item, 'busy', val)
    },
    selectWidgetChange(row) {
      this.selectedWidget = row
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  }
};
