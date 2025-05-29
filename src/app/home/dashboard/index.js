import dashboardService from '@/api/home/dashboard/dashboardService.js';
import widgetService from '@/api/home/widget/widgetService.js';
import Vue from "vue";
import { GridLayout, GridItem } from "vue-grid-layout"
import NameKeyDialog from "../components/nameKeyDialog/index.vue";
import { exportDashboard } from "./utils/request.js";
import { getNameKeyDialogCfg, getMode2Label } from "./utils/config.js";
import { ADD, EDIT, COPY } from "./utils/constant.js";
const files = require.context('@/app/home/dashboard/widget/', true, /setting.vue|chart.vue/);

export default {
  name: 'dashboard',
  components: {
    GridLayout,
    GridItem,
    NameKeyDialog,
  },
  props: {
    type: {}
  },
  data() {
    return {
      dashboardType: this.type || 'dashboard',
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
      rowHeight: 4,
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
      selectedWidget: null,
      model2Label: getMode2Label(),
      copyItem: null,
      dialogSettingWidgetMode: ADD,
      exporting: false,
      nameKeyDialogCfg: getNameKeyDialogCfg(),
    }
  },
  computed: {
    isDevMode() {
      return sessionStorage.getItem("devMode") === "devManager";
    },
    dialogSettingWidgetTitle() {
      const titles = [];

      titles.push(`${this.model2Label[this.dialogSettingWidgetMode]}面板`);

      if (this.copyItem) {
        titles.push(this.copyItem.label);
      }

      return titles.join(" - ");
    },
  },
  created() {
    this.load()
    this.getDashboardList().then(() => {
      if (this.dashboardList && this.dashboardList.length > 0) {
        this.handleItem(this.dashboardList[0].id)
      }
    })
  },
  mounted() {
  },
  activated() {
    this.showWdList = true
  },
  deactivated() {
    this.showWdList = false
  },
  methods: {
    load() {
      for (let src of files.keys()) {
        src = src.slice(2)
        const names = src.split('/')
        const name = names[0] + names[1][0].toUpperCase() + names[1].slice(1, names[1].length - 4)
        this.registComponent(name, src)
      }
    },
    registComponent(name, src) {
      const path = (resolve) => require([`@/app/home/dashboard/widget/${src}`], resolve);
      Vue.component(name, path);
    },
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
    refreshDetail() {
      this.handleItem(this.activeId)
    },
    refreshDashboardList() {
      this.getDashboardList().then(() => {
        if (this.dashboardList && this.dashboardList.length > 0) {
          if(this.dashboardList.findIndex(db => db.id === this.activeId) < 0) {
            this.handleItem(this.dashboardList[0].id)
            this.state = 'view'
          }
        }
      })
    },
    getItem(id) {
      if (this.beChanged) {
        this.$hiteConfirm('有数据未保存，确认继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.state = 'view'
          this.handleItem(id)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.state = 'view'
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
              this.$set(w, 'i', w.name + this.randomName(16))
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
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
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
        } else {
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
      this.dialogSettingWidgetMode = COPY;
      this.copyItem = {
        x: 0,
        y: maxY,
        width: 12,
        w: 12,
        height: 50,
        h: 50,
        i: item.name + this.randomName(16),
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
      this.dialogSettingWidgetMode = ADD;
      this.copyItem = {
        x: 0,
        y: maxY,
        width: 12,
        w: 12,
        height: 50,
        h: 50,
        i: this.selectedWidget.name + this.randomName(16),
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
    async exportDashboard({ item }) {
      if (this.exporting) {
        return this.$warn("当前正在导出中，请稍后...");
      }

      const { name } = item;

      this.exporting = true;
      const { success, message } = await exportDashboard({ name });
      this.exporting = false;

      if (!success) {
        this.$errorTip(message);
      }
    },
    openNameKeyDialog({ item }) {
      this.nameKeyDialogCfg.visible = true;
      this.nameKeyDialogCfg.id = item.id;
    },
    closeNameKeyDialog() {
      this.nameKeyDialogCfg = getNameKeyDialogCfg();
    },
    handleNameKeyDialogSuccess() {
      this.refreshDashboardList();
      this.closeNameKeyDialog();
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
        const params = JSON.parse(JSON.stringify(item))
        params.label = this.renameLabel
        dashboardService.renameDashboard(params).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '修改名称成功',
              type: 'success'
            });
            this.renameLock = false
            this.renameLock = ''
            this.getDashboardList()
            item.label = this.renameLabel
            if(this.currItem.id === item.id) {
              this.currItem.label = this.renameLabel
            }
          } else {
            this.renameLock = false
            this.renameLabel = item.label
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
      this.$hiteConfirm('确认删除吗?', '提示', {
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
              // this.getDashboardList()
              this.handleItem(res.data)
              if(this.$hasPermission('index:dashboard:edit')) {
                this.state = 'edit'
              }
            } else {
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
      this.dialogSettingWidgetMode = EDIT;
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
        this.currWidget.i = data.name + this.randomName(16),
          this.currWidget.config = data
        this.currWidget.config.hasSetting = true
        if (!nopush) {
          this.widgets.push(this.currWidget)
        }
        this.closeSettingWidgetDialog();
      })

      this.beChanged = true
    },
    closeSettingWidgetDialog() {
      this.dialogSettingWidgetMode = ADD;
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
};
