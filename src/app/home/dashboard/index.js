import dashboardService from '@/api/home/dashboard/dashboardService.js';
import widgetService from '@/api/home/widget/widgetService.js';
import ResourceDialog from './widget/resource/dialog.vue'
import ResourceChart from './widget/resource/chart.vue'
import device_statusDialog from './widget/device_status/dialog.vue'
import device_statusChart from './widget/device_status/chart.vue'
import Concerned_indicatorsDialog from './widget/concerned_indicators/dialog.vue'
import Concerned_indicatorsChart from './widget/concerned_indicators/chart.vue'
import PerformanceDialog from './widget/performance/dialog.vue'
import PerformanceChart from './widget/performance/chart.vue'
import AlarmDialog from './widget/alarm/dialog.vue'
import AlarmChart from './widget/alarm/chart.vue'
import MemoryDialog from './widget/memory/dialog.vue'
import MemoryChart from './widget/memory/chart.vue'
import Basic_infoDialog from './widget/basic_info/dialog.vue'
import Basic_infoChart from './widget/basic_info/chart.vue'
import Host_hardwareDialog from './widget/host_hardware/dialog.vue'
import Host_hardwareChart from './widget/host_hardware/chart.vue'
import Network_hardwareDialog from './widget/network_hardware/dialog.vue'
import Network_hardwareChart from './widget/network_hardware/chart.vue'
import VlanDialog from './widget/vlan/dialog.vue'
import VlanChart from './widget/vlan/chart.vue'
import Latest_samplingDialog from './widget/latest_sampling/dialog.vue'
import Latest_samplingChart from './widget/latest_sampling/chart.vue'
import Port_tableDialog from './widget/port_table/dialog.vue'
import Port_tableChart from './widget/port_table/chart.vue'
import TopNDialog from './widget/topN/dialog.vue'
import TopNChart from './widget/topN/chart.vue'
import Alarm_statisticDialog from './widget/alarm_statistic/dialog.vue'
import Alarm_statisticChart from './widget/alarm_statistic/chart.vue'
import Alarm_trendDialog from './widget/alarm_trend/dialog.vue'
import Alarm_trendChart from './widget/alarm_trend/chart.vue'
import LldpDialog from './widget/lldp/dialog.vue'
import LldpChart from './widget/lldp/chart.vue'
import Port_panelDialog from './widget/port_panel/dialog.vue'
import Port_panelChart from './widget/port_panel/chart.vue'
import TopologyDialog from './widget/topology/dialog.vue'
import TopologyChart from './widget/topology/chart.vue'
import Link_topNDialog from './widget/link_topN/dialog.vue'
import Link_topNChart from './widget/link_topN/chart.vue'
import Host_resource_last_samplingDialog from './widget/host_resource_last_sampling/dialog.vue'
import Host_resource_last_samplingChart from './widget/host_resource_last_sampling/chart.vue'
import { randomName } from '@/utils/index.js'
import { GridLayout, GridItem } from "vue-grid-layout"

export default {
  name: 'dashboard',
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
    TopologyChart,
    TopologyDialog,
    Link_topNDialog,
    Link_topNChart,
    Host_resource_last_samplingDialog,
    Host_resource_last_samplingChart,
  },
  props:{
    type: {}
  },
  data(){
    return {
      dashboardType:this.type,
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
          { required: true, message: '请输入名称', trigger: 'blur'  }
        ]
      },
      rowHeight: 50,
      widgets: [],
      currWidget: null,
      state: 'view',
      renameId: null,
      renameLabel: '',
      widgetTableConfig: {
        selectMode: "single",
        columns:[
          { name: "label", label: "面板名称", width:120},
          { name: "description", label: "描述", width:150, sortable:false},
          { name: "version", label: "版本", width:80},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      widgetPage: [],
      dialogSettingWidgetVisible: false,
      isUnfold: true, // 是否展开状态
      switchIcon: 'to-left',
      renameLock: false,
      showWdList: true,
      beChanged: false,
    }
  },
  created() {
    this.getDashboardList().then(() => {
      if(this.dashboardList && this.dashboardList.length > 0) {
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
        if(res.status == 200) {
          this.dashboardList = res.data
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getWidgetList(config) {
      widgetService.queryWidgetList(config).then(res => {
        if(res.status == 200) {
          this.widgetPage = res.data.rows
          this.widgetTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getItem(id) {
      if(this.beChanged) {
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
      if(tooltipDoms && tooltipDoms.length > 0) {
        const tooltipDomsLen = tooltipDoms.length
        for(let i = tooltipDomsLen-1; i >= 0; i--) {
          tooltipDoms[i].parentNode.removeChild(tooltipDoms[i])
        }
      }
      this.activeId = id
      dashboardService.queryDashboardById(this.activeId).then(res => {
        if(res.status == 200) {
          this.currItem = res.data
          if(this.currItem && this.currItem.widgets) {
            this.widgets = this.currItem.widgets
            for(let w of this.widgets){
              this.$set(w, 'i', w.name + randomName(16))
              this.$set(w, 'w', w.width)
              this.$set(w, 'h', w.height)
            }
          }
          this.beChanged = false
        } else {
          this.$message.error(res.message);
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
      if(this.beChanged) {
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
      if(this.currItem && this.currItem.widgets) {
        this.widgets = this.currItem.widgets
        for(let w of this.widgets){
          w.width = w.w
          w.height = w.h
        }
      }
      dashboardService.editDashboard(this.currItem).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          this.beChanged = false
          this.handleItem(this.currItem.id)
        } else {
          this.$message({
            message: '保存失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    addWidget() {
      this.dialogAddWidgetVisible = true
    },
    copyWidget(item) {
      let maxY = 0
      this.widgets.forEach(w => {
        if(maxY < w.y) {
          maxY = w.y
        }
      })
      const tempItem = {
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
      this.widgets.push(tempItem)
      this.beChanged = true
      this.$nextTick(() => {
        this.settingWidget(tempItem)
      })
    },
    confirmWidget() {
      const selectedWidget = this.$refs.table.getSelection()
      if (selectedWidget == null) {
        this.$message({
          message: '请选择面板',
          type: 'warning'
        });
        return
      }
      let maxY = 0
      this.widgets.forEach(w => {
        if(maxY < w.y) {
          maxY = w.y
        }
      })
      const tempItem = {
        x: 0,
        y: maxY,
        width: 12,
        w: 12,
        height: 8,
        h: 8,
        i: selectedWidget.name + randomName(16),
        name: selectedWidget.name,
        showLabel: '1',
        label: selectedWidget.label,
        frequency: 300,
        config: {
          ...selectedWidget,
          hasSetting: false
        }
      }
      this.widgets.push(tempItem)
      this.dialogAddWidgetVisible = false
      this.beChanged = true
      this.$nextTick(() => {
        this.settingWidget(tempItem)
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
      if(!this.renameLock) {
        this.renameLock = true
        item.label = this.renameLabel
        dashboardService.renameDashboard(item).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '修改名称成功',
              type: 'success'
            });
            this.renameLock = false
            this.renameLock = ''
            this.getDashboardList()
          } else {
            this.renameLock = false
            this.$message({
              message: '修改名称失败:'+res.message,
              type: 'error'
            });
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
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.getDashboardList().then(() => {
              if(this.dashboardList && this.dashboardList.length > 0) {
                this.handleItem(this.dashboardList[0].id)
              } else {
                this.currItem = null
                this.activeId = null
                this.widgets = []
              }
            })
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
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
            if(res.status === 200) {
              this.$message({
                message: '新增成功',
                type: 'success'
              });
              this.dialogAddDashboardVisible = false
              this.getDashboardList()
              this.handleItem(res.data)
              this.state = 'edit'
            } else {
              this.$message({
                message: '新增失败:'+res.message,
                type: 'error'
              });
            }
          })
        } else {
          return false
        }
      })
    },
    refreshWidget(item) {
      item.config.hasSetting && this.$refs[item.i][0].refreshChart()
    },
    settingWidget(item) {
      this.currWidget = item
      this.dialogSettingWidgetVisible = true
    },
    confirmSettingWidget() {
      if(this.currWidget.name === 'resource') {
        this.$refs.resourceDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'device_status') {
        this.$refs.ipStatusDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'concerned_indicators') {
        this.$refs.focusIndicatorDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'performance') {
        this.$refs.performanceTrendDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'alarm') {
        this.$refs.alarmdDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'memory') {
        this.$refs.memoryDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'basic_info') {
        this.$refs.basicInfoDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'host_hardware') {
        this.$refs.host_hardwareDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'network_hardware') {
        this.$refs.network_hardwareDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'vlan') {
        this.$refs.vlanDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'latest_sampling') {
        this.$refs.latest_samplingDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'port_table') {
        this.$refs.port_tableDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'topN') {
        this.$refs.topNDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'alarm_statistic') {
        this.$refs.alarm_statisticDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'alarm_trend') {
        this.$refs.alarm_trendDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'lldp') {
        this.$refs.lldpDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'port_panel') {
        this.$refs.port_panelDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'topology') {
        this.$refs.topologyDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'link_topN') {
        this.$refs.link_topNDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      } else if(this.currWidget.name === 'host_resource_last_sampling') {
        this.$refs.host_resource_last_samplingDialog.getForm(data => {
          if(!data) {
            return
          }
          this.currWidget.showLabel = data.showLabel
          this.currWidget.label = data.label
          this.currWidget.frequency = data.frequency
          this.currWidget.i = data.name + randomName(16),
          this.currWidget.config = data
          this.currWidget.config.hasSetting = true
          this.dialogSettingWidgetVisible = false
        })
      }

      this.beChanged = true
    },
    delWidget(item) {
      const index = this.widgets.findIndex(w => w.i === item.i)
      if(index >= 0) {
        this.widgets.splice(index, 1)
        this.beChanged = true
      }
    },
    resize() {
      if(this.$route.name !== 'dashboard') {
        return
      }
      this.$nextTick(() => {
        const contextWidth = this.$refs.mainContext.offsetWidth
        const scaleRatio = contextWidth / 1400
        this.rowHeight = Math.floor(scaleRatio * 50)
      })
    },
    chartResizedEvent(i) {
      this.$refs[i][0] && this.$refs[i][0].refreshChart()
      this.beChanged = true
    },
    chartMoveEvent() {
      this.beChanged = true
    },
    closeLeft() {
      this.isUnfold = !this.isUnfold
      this.switchIcon = this.isUnfold? 'to-left': 'to-right'
    },
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  }
};
