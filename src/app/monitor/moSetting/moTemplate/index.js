import moTemplateService from "@/api/monitor/moTemplateService.js";
import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import resourceCount from './count.vue';
import ResourceTree from '@/app/components/resource/tree';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import IndicatorItem from '@/app/components/indicator/item/index.vue'

export default {
  name: 'moTemplate',
  components: {
    ResourceTree,
    resourceMeta,
    resourceCount,
    IndicatorItem
  },
  data() {
    var validateIndicators = (rule, value, callback) => {
      if((!this.form.indicators || this.form.indicators.length === 0) && (!this.form.detectors || this.form.detectors.length === 0)) {
        callback(new Error('请添加指标或者指标项'));
      }
      callback();
    };
    var validateExpressions = (rule, value, callback) => {
      if(!this.newAlarmRuleForm.expressions.filters || this.newAlarmRuleForm.expressions.filters.length === 0) {
        callback(new Error('请添加指标项'));
      }
      callback();
    };
    var validateRecoverExpressions = (rule, value, callback) => {
      if(this.newAlarmRuleForm.customRecover && (!this.newAlarmRuleForm.recoverExpressions.filters || this.newAlarmRuleForm.recoverExpressions.filters.length === 0)) {
        callback(new Error('请添加指标项'));
      }
      callback();
    };
    var validateOfflineExpressions = (rule, value, callback) => {
      if(!this.form.offlineExpressions.filters || this.form.offlineExpressions.filters.length === 0) {
        callback(new Error('请添加离线参数'));
      }
      callback();
    };
    return {
      filterText: '',
      root: "",
      mode: 'review',
      form: {
        label: "",
        resourceClass: "",
        isDefault: false,
        flag: "1",
        description: "",
        updatedTime: "",
        indicators: [],
        detectors: [],
        onlineConfig: {},
        alarmLevel: 5,
        offlineExpressions: {},
      },
      delayOptions: [{value:0, label:"0次"},{value:1, label:"1次"},{value:2, label:"2次"},{value:3, label:"3次"}],
      templateList: [],
      templateOptions: [],
      indicatorTableConfig: {
        selectMode: "multi",
        rowKey: 'rowKey',
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
          { name: "indicator", label: "采集指标标识", width:100, sortable:"auto"},
          { name: "label", label: "采集指标名称", width:120, type:"template", sortable:"auto" },
          { name: "interval", label: "采集频率", type: 'enum', enum: 'monitor_sampling_interval', width:100, sortable:"auto"}
        ],
      },
      indicatorTableConfigOp: {
        selectMode: "multi",
        rowKey: 'rowKey',
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
          { name: "indicator", label: "采集指标标识", width:100, sortable:"auto"},
          { name: "label", label: "采集指标名称", width:120, type:"template", sortable:"auto" },
          { name: "interval", label: "采集频率", type: 'enum', enum: 'monitor_sampling_interval', width:100, sortable:"auto"}
        ],
        operation:{
          width: 60,
          actions: [
            {name: "setting", label: "高级设置", icon: "setting", permission: "monitor:indicator:edit", act: this.indicatorSetting}
          ]
        },
      },
      indicatorPage: [],
      tempData: {},
      tempAlarmRuleData: {},
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        offlineExpressions: [
          { required: true, validator: validateOfflineExpressions, trigger: 'change'  }
        ],
        // indicators: [
        //   { required: true, validator: validateIndicators, trigger: 'none' }
        // ],
      },
      indicatorRules: {
        interval: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      alarmRuleRules: {
        catInterval: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      alarmRuleTableConfig: {
        selectMode: false,
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'level') {
            if (row.level == "1") {
              return { color: "#44B2FF"}
            } else if (row.level == "2") {
              return { color: "#F2EB40"}
            } else if (row.level == "3") {
              return { color: "#F88240"}
            } else if (row.level == "4") {
              return { color: "#AC2DE9"}
            } else if (row.level == "5") {
              return { color: "#F84040"}
            }
          }
        },
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}, sortable:"auto"},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80, sortable:"auto"}, 
          { name: "level", label: "告警等级", type: 'template', width:100, widthFixed: true, sortable:"auto"},
          { name: "catInterval", label: "复检频率", type: 'enum', options: [{
              label: '--',
              value: 0
            }, {
              label: '5秒',
              value: 5
            }, {
              label: '10秒',
              value: 10
            }, {
              label: '15秒',
              value: 15
            }, {
              label: '30秒',
              value: 30
            }, {
              label: '1分钟',
              value: 60
            }], width:80, sortable:"auto"
          },
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      alarmRuleTableConfigOp: {
        selectMode: false,
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'level') {
            if (row.level == "1") {
              return { color: "#44B2FF"}
            } else if (row.level == "2") {
              return { color: "#F2EB40"}
            } else if (row.level == "3") {
              return { color: "#F88240"}
            } else if (row.level == "4") {
              return { color: "#AC2DE9"}
            } else if (row.level == "5") {
              return { color: "#F84040"}
            }
          }
        },
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80, sortable:"auto"}, 
          { name: "level", label: "告警等级", type: 'template', width:100, widthFixed: true, sortable:"auto"},
          { name: "catInterval", label: "复检频率", type: 'enum', options: [{
              label: '--',
              value: 0
            }, {
              label: '5秒',
              value: 5
            }, {
              label: '10秒',
              value: 10
            }, {
              label: '15秒',
              value: 15
            }, {
              label: '30秒',
              value: 30
            }, {
              label: '1分钟',
              value: 60
            }], width:80, sortable:"auto"
          },
        ],
        operation:{
          width: 80,
          actions: [
            {name: "setting", label: "设置", icon: "setting", permission: "monitor:indicator:edit", act: this.alarmRuleSetting},
            {name: "del", label: "删除", icon: "delete", act: this.delAlarmRule}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      alarmRulePage: {},
      detectorsPageObj: {},
      dialogSetIndicatorVisible: false,
      dialogSetAlarmRuleVisible: false,
      dialogRulesVisible: false,
      activeIndicator: null,
      selectRulesTableConfig: {
        selectMode: "multi",
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:100, widthFixed: true},
          { name: "manualRecover", label: "人工恢复", type: 'template', width:80},
          { name: "indicator", label: "指标", width:120, type: 'template', search: false}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      selectRulesPage: [],
      dialogNewRuleVisible: false,
      showIndicatorTable: true,
      

      // 新建告警规则的弹框
      newAlarmRuleForm: {
        label: "",
        resourceClass: "",
        type: "perf",
        level: 3,
        alarmDelay: 3,
        recoverDelay: 3,
        // catInterval: 0,
        manualRecover: false,
        expressions: {},
        indicator: null,
        customRecover: false,
        recoverExpressions: {},
        flag: "1",
        description: "",
      },
      newAlarmRuleColumns: [],
      newAlarmRuleRules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        indicator: [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
        expressions: [
          { required: true, validator: validateExpressions, trigger: 'change'  }
        ],
        recoverExpressions: [
          { required: true, validator: validateRecoverExpressions, trigger: 'change'  }
        ],
      },
      copyForm: {
        sourceId: null,
        label: ""
      },
      copyRules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      oriId: null,
      oriIsDefault: false,
      formJson: '',
      nodeName: null,
      copyVisible: false,
      onlineValues: ['ip_status', 'alive'],
      onlineComparison: 'EQ',
      onlineParams: '1',
      catIntervalOptions: [{
        label: '--',
        value: 0
      }, {
        label: '5秒',
        value: 5
      }, {
        label: '10秒',
        value: 10
      }, {
        label: '15秒',
        value: 15
      }, {
        label: '30秒',
        value: 30
      }, {
        label: '1分钟',
        value: 60
      }],
      retryIntervalOptions: [{
        label: '--',
        value: 0
      }, {
        label: '1秒',
        value: 1
      }, {
        label: '2秒',
        value: 2
      }, {
        label: '5秒',
        value: 5
      }, {
        label: '10秒',
        value: 10
      }, {
        label: '15秒',
        value: 15
      }]
    }

  },
  computed: {
    loading() {
      if(this.mode == 'review' && this.form.id == null) {
        return true
      }
      return false
    },
    ifSelectDefaultTemplate() {
      const target = this.templateOptions.find((item) => item.value === this.form.id);
      const ifSelectDefaultTemplate = Boolean(target?.isDefault);
      return ifSelectDefaultTemplate;
    },
  },
  watch: {
    filterText(val) {
      this.$refs.resourceTree.filter(val);
    },
  },
  created() {
  },
  methods: {
    delAlarmRule(row) {
      let findIndex = this.form.detectors.findIndex(item => {
        // if(typeof row.id != 'undefined') {
          return row.id = item.id
        // } else {
        //   return row.ruleId = item.ruleId
        // }
      })
      if(findIndex > -1) {
        this.form.detectors.splice(findIndex, 1)
      }
      if(this.alarmRulePage[row.indicator.name] && this.alarmRulePage[row.indicator.name].length > 0 ) {
        findIndex = this.alarmRulePage[row.indicator.name].findIndex(item => {
          // if(typeof row.id != 'undefined') {
            return row.id = item.id
          // } else {
          //   return row.ruleId = item.ruleId
          // }
        })
        if(findIndex > -1) {
          this.alarmRulePage[row.indicator.name].splice(findIndex, 1)
        }
      }
    },
    getEnableStatusColor(status) {
      if (status == "1") {
        return "green-column"
      } else {
        return "red-column"
      }
    },
    getLevelStatusColor(level) {
      if (level == "1") {
        return "hint"
      } else if (level == "2") {
        return "general"
      } else if (level == "3") {
        return "lurgency"
      } else if (level == "4") {
        return "senior"
      } else if (level == "5") {
        return "urgency"
      }
    },
    confirmSetIndicator() {
      this.$refs.indicatorForm.validate(async (valid) => {
        if (valid) {
          const row = this.indicatorPage.find(item => item.indicator === this.tempData.indicator)
          if(row) {
            row.interval = this.tempData.interval
            row.retries = this.tempData.retries
            row.retryInterval = this.tempData.retryInterval
          }
          this.$refs.indicatorTable.toggleRowSelection(row, true)
          this.dialogSetIndicatorVisible = false
        } else {
          return false;
        }
      })       
    },
    confirmSetAlarmRule() {
      this.$refs.alarmRuleForm.validate(async (valid) => {
        if (valid) {
          let findIndex = this.form.detectors.findIndex(item => {
            return this.tempAlarmRuleData.id === item.id
          })
          if(findIndex > -1) {
            this.form.detectors[findIndex].catInterval = this.tempAlarmRuleData.catInterval
          }
          if(this.alarmRulePage[this.tempAlarmRuleData.indicator.name] && this.alarmRulePage[this.tempAlarmRuleData.indicator.name].length > 0 ) {
            findIndex = this.alarmRulePage[this.tempAlarmRuleData.indicator.name].findIndex(item => {
              return this.tempAlarmRuleData.id === item.id
            })
            if(findIndex > -1) {
              const row = this.alarmRulePage[this.tempAlarmRuleData.indicator.name][findIndex]
              if(row) {
                row.catInterval = this.tempAlarmRuleData.catInterval
              }
            }
          }
          this.dialogSetAlarmRuleVisible = false
        } else {
          return false;
        }
      })       
    },
    indicatorSetting(row) {
      this.dialogSetIndicatorVisible = true
      this.tempData = JSON.parse(JSON.stringify(row))
    },
    alarmRuleSetting(row) {
      this.dialogSetAlarmRuleVisible = true
      this.tempAlarmRuleData = JSON.parse(JSON.stringify(row))
    },
    getFirstLeaf(data) {
      this.nodeName = data.name
      this.form.resourceClass = data.name
      this.getDefaultForm().then(() => {
        this.$nextTick(() => {
          this.$watchPropsChange(['form', 'onlineValues', 'onlineComparison', 'onlineParams', 'indicatorPage', 'alarmRulePage'] )
        })
      })
      this.getNodeTemplateList()
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.name)
      })
    },
    getMetricsList() {
      const config = { filters: [], pageNum: 1, pageSize: 1000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.form.resourceClass }
      return metricsService.queryMetricsList(config, true).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows.map(row => ({
            id: undefined,
            rowKey: row.id,
            indicator: row.name,
            label: row.label,
            interval: 300,
            retries: undefined,
            retryInterval: 0,
            indicatorId: row.id,
            items: row.items
          }))
          this.indicatorTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    moNodeClick(data) {
      if(data.name == this.nodeName) {
        return
      }
      if(this.unsave) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$refs.form.clearValidate()
          this.nodeName = data.name
          this.mode = 'review'
          this.showIndicatorTable = false
          this.form.resourceClass = data.name
          this.getDefaultForm(true).then(() => {
            this.$nextTick(() => {
              this.unsave = false
            })
          })
          this.getNodeTemplateList()
          this.$nextTick(() => {
            this.$refs.resourceTree.setCurrentKey(data.name);
          })
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          this.$nextTick(() => {
            this.$refs.resourceTree.setCurrentKey(this.nodeName);
          })  
        })
      } else {
        this.$refs.form.clearValidate()
        this.nodeName = data.name
        this.mode = 'review'
        this.showIndicatorTable = false
        this.form.resourceClass = data.name
        this.getDefaultForm(true).then(() => {
          this.$nextTick(() => {
            this.unsave = false
          })
        })
        this.getNodeTemplateList()
        this.$nextTick(() => {
          this.$refs.resourceTree.setCurrentKey(data.name);
        })
      }
    },
    templateChange(id) {
      const p1 = this.getMetricsList()
      const p2 = moTemplateService.getTemplate(id)
      return Promise.all([p1, p2]).then(ps => {
        if (ps[1].status == 200) {
          this.form = ps[1].data
          this.onlineValues = ['ip_status', 'alive']
          this.onlineComparison = 'EQ'
          this.onlineParams = '1'
          if(this.form.onlineConfig != null) {
            this.onlineValues = [this.form.onlineConfig.indicator, this.form.onlineConfig.indicatorItem]
            this.onlineComparison = this.form.onlineConfig.comparison
            this.onlineParams = this.form.onlineConfig.params
          }
          this.formJson = JSON.stringify(this.form)
          this.alarmRulePage = {}
          this.form.detectors.forEach(detector => {
            if(!this.alarmRulePage[detector.indicator.name]) {
              this.$set(this.alarmRulePage, detector.indicator.name, [])
            }
            this.alarmRulePage[detector.indicator.name].push(detector)
          })
          this.indicatorPage.forEach(row => {
            const findObject = this.form.indicators.find((v) => v.indicator === row.indicator)
            if(findObject) {
              row.id = findObject.id
              row.interval = findObject.interval
              row.retries = findObject.retries
              row.retryInterval = findObject.retryInterval
              this.$refs.indicatorTable.toggleRowSelection(row, true)
            } else {
              this.$refs.indicatorTable.toggleRowSelection(row, false)
            }
          })
          this.$nextTick(() => {
            this.unsave = false
          })
        } else {
          // this.$message.error(ps[1].message);
          this.$errorTip(ps[1].message);
        }
      })
    },
    getDefaultForm(flag) {
      const p1 = this.getMetricsList()
      const p2 = moTemplateService.getDefaultTemplate(this.form.resourceClass)
      return Promise.all([p1, p2]).then(ps => {
        if (ps[1].status == 200) {
          if(ps[1].data) {
            this.form = ps[1].data
            this.onlineValues = ['ip_status', 'alive']
            this.onlineComparison = 'EQ'
            this.onlineParams = '1'
            if(this.form.onlineConfig != null) {
              this.onlineValues = [this.form.onlineConfig.indicator, this.form.onlineConfig.indicatorItem]
              this.onlineComparison = this.form.onlineConfig.comparison
              this.onlineParams = this.form.onlineConfig.params
            }
            this.formJson = JSON.stringify(this.form)
            this.alarmRulePage = {}
            this.form.detectors.forEach(detector => {
              if(!this.alarmRulePage[detector.indicator.name]) {
                this.$set(this.alarmRulePage, detector.indicator.name, [])
              }
              this.alarmRulePage[detector.indicator.name].push(detector)
            })
            if(flag) {
              this.showIndicatorTable = true
            }
            this.indicatorPage.forEach(row => {
              const findObject = this.form.indicators.find((v) => v.indicator === row.indicator)
              if(findObject) {
                row.id = findObject.id
                row.interval = findObject.interval
                row.retries = findObject.retries
                row.retryInterval = findObject.retryInterval
                this.$nextTick(() => {
                  this.$refs.indicatorTable.toggleRowSelection(row, true)
                })
              }
            })
          } else {
            if(flag) {
              this.showIndicatorTable = true
            }
            this.form.id = null
            this.toAdd()
          }
        } else {
          // this.$message.error(ps[1].message);
          this.$errorTip(ps[1].message);
        }
      })

    },
    getNodeTemplateList() {
      return moTemplateService.queryTemplateList({
        filters: [],
        pageNum: 1,
        pageSize: 100,
        resourceClass: this.form.resourceClass
      }).then(res => {
        if (res.status == 200) {
          this.templateList = res.data.rows
          this.templateOptions = []
          this.templateList && this.templateList.length > 0 && this.templateList.forEach(item => {
            this.templateOptions.push({
              label: item.label,
              value: item.id,
              isDefault: item.isDefault,
            })
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    saveMoTemplate() {
      if(this.alarmRulePage) {
        this.indicatorPage.forEach(ip => {
          if(this.alarmRulePage[ip.indicator] && this.alarmRulePage[ip.indicator].length > 0) {
            this.$refs.indicatorTable.toggleRowSelection(ip, true)
          }
        })
        for(let ip of this.indicatorPage) {
          if(this.alarmRulePage[ip.indicator] && this.alarmRulePage[ip.indicator].length > 0) {
            if(this.alarmRulePage[ip.indicator].findIndex(item => item.catInterval > ip.interval) >= 0) {
              this.$message({
                message: '复检频率不能大于采集频率',
                type: 'warning'
              });
              return
            }
          }
        }
      }
      if(this.$refs.indicatorTable.getSelection().length > 0) {
        this.form.indicators = this.$refs.indicatorTable.getSelection().map(item => ({
          id: item.id,
          indicator: item.indicator,
          interval: item.interval,
          retries: item.retries,
          retryInterval: item.retryInterval
        }))
      } else {
        this.form.indicators = []
      }
      this.form.detectors = []
      if(this.alarmRulePage) {
        for(let vs of Object.values(this.alarmRulePage)) {
          this.form.detectors.push(...vs)
        }
      }

      if(this.onlineValues != null && this.onlineValues.length > 0) {
        this.form.onlineConfig = {
          comparison: this.onlineComparison,
          indicator: this.onlineValues[0],
          indicatorItem: this.onlineValues[1],
          params: this.onlineParams
        }
      } else {
        this.form.onlineConfig = {
          comparison: null,
          indicator: "",
          indicatorItem: "",
          params: ""
        }
      }

      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if(this.mode === 'add') {
            moTemplateService.saveTemplate(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.form.id = res.data.id
                this.templateChange(this.form.id).then(res => {
                  this.unsave = false
                })
                this.mode = 'review'
                this.getNodeTemplateList()
              } else {
                // this.$message.error(res.message)
                this.$errorTip(res.message)
              }
            })
          } else {
            moTemplateService.editTemplate(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.templateChange(this.form.id).then(res => {
                  this.unsave = false
                })
                this.mode = 'review'
                this.getNodeTemplateList()
              } else {
                // this.$message.error(res.message)
                this.$errorTip(res.message)
              }
            })
          }
        } else {
          return false;
        }
      })
    },
    getRulesPage(config) {
      if(!config) {
        config = {filters: []}
      }
      config.filters.push({ column: 'indicator', comparison: "EQ", params: this.activeIndicator, condition: "AND" })
      config.resourceClass = this.form.resourceClass
      alarmRuleService.queryAlarmRuleList(config).then(res => {
        if(res.status == 200) {
          this.selectRulesPage = res.data.rows
          this.selectRulesTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    confirmRules() {
      let selection = this.$refs.selectRulesTable.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条告警规则',
          type: 'warning'
        });
        return
      }
      if(!this.alarmRulePage[this.activeIndicator]) {
        this.$set(this.alarmRulePage, this.activeIndicator, [])
      } else {
        // const index = selection.findIndex(v => v.indicator.name == this.alarmRulePage[this.activeIndicator].indicator.name)
        const index = selection.findIndex(v => this.alarmRulePage[this.activeIndicator].findIndex(k => k.id === v.id) >= 0)
        if(index >= 0) {
          this.$message({
            message: '有告警规则重复，不能添加！',
            type: 'warning'
          });
          return
        }

      }
      selection.forEach(item => {
        item.catInterval = 15
        this.alarmRulePage[this.activeIndicator].push(item)
      })
      this.dialogRulesVisible = false
    },
    selectRules(indicator) {
      this.dialogRulesVisible = true
      this.activeIndicator = indicator
    },
    newRules(indicatorId, row) {
      this.activeIndicator = row.indicator
      this.dialogNewRuleVisible = true

      this.newAlarmRuleForm.resourceClass = this.form.resourceClass
      this.newAlarmRuleForm.indicator = row
      this.newAlarmRuleForm.indicator.name = row.indicator
      this.newAlarmRuleForm.expressions = {}
      this.newAlarmRuleForm.recoverExpressions = {}
      this.newAlarmRuleColumns = []
      metricsService.getMetrics(indicatorId).then(res => {
        if(res.status == 200) {
          this.newAlarmRuleColumns = res.data.items
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    setToDefault() {
      moTemplateService.setTemplateToDefault(this.form.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '成功',
            type: 'success'
          })
          this.templateChange(this.form.id)
          this.getNodeTemplateList()
        } else {
          // this.$message.error(res.message)
          this.$errorTip(res.message)
        }
      })
    },
    toAdd() {
      this.oriId = null;
      this.oriIsDefault = false;
      if(this.form.id != null && this.form.id != '') {
        this.oriId = this.form.id
      }
      this.$refs.form.clearValidate()
      this.mode = 'add'
      this.form = {
        id: null,
        label: "",
        resourceClass: this.form.resourceClass,
        isDefault: false,
        flag: "1",
        description: "",
        updatedTime: "",
        indicators: [],
        detectors: [],
        onlineConfig: {},
        alarmLevel: 5,
        offlineExpressions: {},
      }
      this.onlineValues = ['ip_status', 'alive']
      this.onlineComparison = 'EQ'
      this.onlineParams = '1'
      this.alarmRulePage = {}
      this.formJson = JSON.stringify(this.form)
      this.$nextTick(() => {
        this.$refs.indicatorTable.clearSelection()
        this.unsave = false
      })
    },
    toEdit() {
      if(this.form.id != null && this.form.id != '') {
        this.oriId = this.form.id
        this.oriIsDefault = this.form.isDefault;
      }
      this.mode = 'edit'
      this.$refs.form.clearValidate()
    },
    toCopy() {
      this.copyVisible = true
      this.copyForm.sourceId = this.form.id
      this.copyForm.label = this.form.label + '复制'
    },
    goBack() {
      if(this.unsave) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => { 
          this.$refs.form.clearValidate()
          this.mode = 'review'
          this.oriId != null && this.templateChange(this.oriId)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })    
        })
      } else {
        this.$refs.form.clearValidate()
        this.mode = 'review'
        this.oriId != null && this.templateChange(this.oriId)
      }
    },
    // 新增模板规则页面
    saveConfirmRules() {
      this.$refs.newAlarmRuleForm.validate((valid) => {
        if (valid) {
          alarmRuleService.saveAlarmRule(this.newAlarmRuleForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'                                
              });
              
              this.dialogNewRuleVisible = false
              this.newAlarmRuleForm = {
                label: "",
                resourceClass: "",
                type: "perf",
                level: 3,
                alarmDelay: 3,
                recoverDelay: 3,
                // catInterval: 0,
                manualRecover: false,
                expressions: {},
                indicator: "",
                customRecover: false,
                recoverExpressions: {},
                flag: "1",
                description: "",
              }
              // this.templateChange(this.form.id)
              res.data.catInterval = 15
              if(!this.alarmRulePage[this.activeIndicator]) {
                this.$set(this.alarmRulePage, this.activeIndicator, [])
              }
              this.alarmRulePage[this.activeIndicator].push(res.data)
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    delMoTemplate() {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        moTemplateService.deleteTemplate(this.form.id).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.$refs.form.clearValidate()
            this.mode = 'review'
            this.showIndicatorTable = false
            this.getDefaultForm(true).then(() => {
              this.$nextTick(() => {
                this.unsave = false
              })
            })
            this.getNodeTemplateList()
            this.$nextTick(() => {
              this.$refs.resourceTree.setCurrentKey(this.form.resourceClass);
            })
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    closeCopyDialog() {
      this.copyVisible = false
    },
    confirmCopy() {
      this.$refs.copyForm.validate((valid) => {
        if (valid) {
          moTemplateService.copyTemplate(this.copyForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '成功',
                type: 'success'
              })
              this.getNodeTemplateList()
              this.copyVisible = false
            } else {
              // this.$message.error(res.message)
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    getResourceTreeData() {
      this.$refs.resourceTree.reload()
    },
    onlineValuesChange(param) {
      this.onlineComparison = ''
      this.onlineParams = ''
    },
    indicatorTableSelectionChange() {
      this.unsave = true
    }
  },
};