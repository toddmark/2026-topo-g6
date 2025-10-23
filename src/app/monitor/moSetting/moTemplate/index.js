import faultAnalyzerService from "@/api/monitor/faultAnalyzerService.js";
import moTemplateService from "@/api/monitor/moTemplateService.js";
import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import ResourcePicker from './components/resourcePicker/index.vue';
import ResourceCountTree from '@/app/components/resource/countTree/index.vue';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import IndicatorItem from '@/app/components/indicator/item/index.vue'
import AlarmLabel from '@/app/components/alarm/label';
import AlarmInput from '@/app/components/alarm/input';
import offlineRuleService from '@/api/monitor/offlineRuleService.js'
import noticeMethodService from "@/api/monitor/noticeMethodService";
import ResourceDialog from "./components/resourceDialog/index.vue";
import { getResourceDialogCfg } from "./utils/config";
import { getObject } from "@/utils/index";

export default {
  name: 'moTemplate',
  components: {
    ResourceCountTree,
    resourceMeta,
    ResourcePicker,
    ResourceDialog,
    IndicatorItem,
    AlarmLabel,
    AlarmInput
  },
  data() {
    var validateExpressions = (rule, value, callback) => {
      this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
    };
    var validateRecoverExpressions = (rule, value, callback) => {
      if(this.newAlarmRuleForm.customRecover) {
        this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
      }
      callback();
    };
    return {
      loading: false,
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
        alarmLevel: 5,
        offlineRuleId: null
      },
      offlineRuleList: [],
      offlineRuleOptions: [],
      delayOptions: [{value:0, label:"0次"},{value:1, label:"1次"},{value:2, label:"2次"},{value:3, label:"3次"}],
      templateList: [],
      templateOptions: [],
      indicatorTableConfig: {
        selectMode: "multi",
        rowKey: 'indicator',
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        // selectable: (row, index) => {
        //   if(this.alarmRulePage[row.indicator] && this.alarmRulePage[row.indicator].length > 0) {
        //     return false
        //   }
        //   return true
        // },
        columns:[
          { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
          { name: "label", label: "采集指标名称", width:120, type:"template" },
          { name: "indicator", label: "采集指标标识", width:100},
          { name: "interval", label: "采集频率", type: 'enum', enum: 'monitor_sampling_interval', width:100},
          { name: "persistence", label: "历史记录", width:100, type:"template", sortable: false},
        ],
      },
      indicatorTableConfigOp: {
        selectMode: "multi",
        rowKey: 'indicator',
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        // selectable: (row, index) => {
        //   if(this.alarmRulePage[row.indicator] && this.alarmRulePage[row.indicator].length > 0) {
        //     return false
        //   }
        //   return true
        // },
        columns:[
          { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
          { name: "label", label: "采集指标名称", width:120, type:"template" },
          { name: "indicator", label: "采集指标标识", width:100},
          { name: "interval", label: "采集频率", type: 'enum', enum: 'monitor_sampling_interval', width:100},
          { name: "persistence", label: "历史记录", width:100, type:"template", sortable: false},
        ],
        operation:{
          width: 60,
          actions: [
            {
              name: "setting",
              label: "高级设置",
              icon: "setting",
              permission: "monitor:moTemplate:edit",
              act: this.indicatorSetting,
              validate: (row) => {
                if (!this.$refs.indicatorTable) {
                  return true;
                }

                const selection = this.$refs.indicatorTable.getSelection();
                const target = selection.find(
                  (item) => item.indicatorId === row.indicatorId
                );
                return Boolean(target);
              },
            },
          ],
        },
      },
      indicatorPage: [],

      dialogFaPkgVisible: false,
      faPkgTableConfig: {
        selectMode: "single",
        columns: [
          { name: "label", label: "分析器名称", width:120},
          { name: "resourceClass", label: "资源类型", type: 'meta', search: false, width:80},
          { name: "description", label: "描述", width:150, sortable:false },
          { name: "lastTime", label: "最后执行时间", type: Date, width:180, widthFixed: true},
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      faPkgPage: [],

      tempData: {},
      tempAlarmRuleData: {},
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        offlineRuleId: [
          { required: true, message: '请选择离线规则', trigger: 'change'  }
        ]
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
        rowKey: 'id',
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "level", label: "告警等级", type: 'template', width:115, widthFixed: true},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80},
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
            }], width:80
          },
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      alarmRuleTableConfigOp: {
        selectMode: false,
        rowKey: 'id',
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "level", label: "告警等级", type: 'template', width:115, widthFixed: true},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80},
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
            }], width:80
          },
        ],
        operation:{
          width: 80,
          actions: [
            {name: "setting", label: "设置", icon: "setting", permission: "monitor:moTemplate:edit", act: this.alarmRuleSetting},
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
          { name: "level", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:115, widthFixed: true},
          { name: "enable", label: "规则状态", type:"template", options:[{value: 1, label: "启用"}, {value: 0, label: "停用"}], width:100, widthFixed: true },
          { name: "indicator", label: "指标名称", width:120, type: 'template', search: false},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80},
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
        enable: true,
        alarmDelay: 3,
        recoverDelay: 3,
        // catInterval: 0,
        manualRecover: false,
        expressions: {},
        indicator: null,
        snapshotIndicator: null,
        customRecover: false,
        recoverExpressions: {},
        flag: "1",
        description: "",
        messageFormat: "${资源名称} ${IP} ${告警规则}，当前值：${当前值}",
        noticeMethodId: null,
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
      // 正在拷贝
      copyLoading: false,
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
      nodeName: null,
      copyVisible: false,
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
      }],
      dialogSnapshotIndicatorVisible: false,
      resourceDialogCfg: getResourceDialogCfg(),
      snapshotIndicatorTableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" },
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80},
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80},
          { name: "description", label: "描述", width:150, sortable:false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      snapshotIndicatorPage: [],
      noticeMethodOptions: [],
    }

  },
  computed: {
    isShowNoTemp() {
      if (!this.loading && this.mode == "review" && this.form.id == null) {
        return true;
      }
      return false;
    },
    ifSelectDefaultTemplate() {
      const target = this.templateOptions.find((item) => item.value === this.form.id);
      const ifSelectDefaultTemplate = Boolean(target?.isDefault);
      return ifSelectDefaultTemplate;
    },
    // 指标多实例还是单实例
    indicatorType() {
      const indicator = getObject(this.newAlarmRuleForm.indicator);
      return indicator.type;
    },
  },
  watch: {
    filterText(val) {
      this.$refs.resourceTree.filter(val);
    },
  },
  created() {
    this.queryNoticeMethodOptions()
  },
  methods: {
    delAlarmRule(row) {
      let findIndex = this.form.detectors.findIndex(item => {
        // if(typeof row.id != 'undefined') {
          return row.id === item.id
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
            return row.id === item.id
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
    confirmSetIndicator() {
      this.$refs.indicatorForm.validate(async (valid) => {
        if (valid) {
          const row = this.indicatorPage.find(item => item.indicator === this.tempData.indicator)
          if(row) {
            row.interval = this.tempData.interval
            row.retries = this.tempData.retries
            row.retryInterval = this.tempData.retryInterval
            row.persistence = this.tempData.persistence
          }
          // this.$refs.indicatorTable.toggleRowSelection(row, true)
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
    async getFirstAbstractionNode(data) {
      this.nodeName = data.name
      this.form.resourceClass = data.name

      this.loading = true;
      const promiseList = [];

      promiseList.push(
        this.getDefaultForm()
          .then(() => {
            this.$nextTick(() => {
              this.$watchPropsChange([
                "form",
                "indicatorPage",
                "alarmRulePage",
              ]);
            });
          })
          .catch((err) => console.error(err))
      );

      promiseList.push(
        this.getNodeTemplateList().catch((err) => console.error(err))
      );
      promiseList.push(
        this.getOfflineRuleList().catch((err) => console.error(err))
      );

      await Promise.all(promiseList).catch((err) => console.error(err));

      this.loading = false;

      this.$nextTick(() => {
        this.$refs.resourceTree && this.$refs.resourceTree.setCurrentKey(data.name)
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
            persistence: false,
            indicatorId: row.id,
            items: row.items,
            type: row.type,
          }))
          this.indicatorTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    async refetchAllData(args = {}) {
      const { data } = args;
      this.nodeName = data.name
      this.form.resourceClass = data.name

      this.loading = true;
      const promiseList = [];

      promiseList.push(
        this.getDefaultForm(true)
          .then(() => {
            this.$nextTick(() => {
              this.unsave = false
            })
          })
          .catch((err) => console.error(err))
      );

      promiseList.push(
        this.getNodeTemplateList().catch((err) => console.error(err))
      );
      promiseList.push(
        this.getOfflineRuleList().catch((err) => console.error(err))
      );

      await Promise.all(promiseList).catch((err) => console.error(err));

      this.loading = false;

      this.$nextTick(() => {
        this.$refs.resourceTree && this.$refs.resourceTree.setCurrentKey(data.name)
      })
    },
    moNodeClick(data) {
      if(data.name == this.nodeName) {
        return
      }
      if(data.abstraction == '1') {
        this.$refs.resourceTree.setCurrentKey(this.nodeName)
        return
      }
      if(this.unsave && this.mode === "edit") {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$refs.form.clearValidate()
          this.mode = 'review'
          this.showIndicatorTable = false
          this.refetchAllData({ data });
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
        this.mode = 'review'
        this.showIndicatorTable = false
        this.refetchAllData({ data });
      }
    },
    templateChange(id) {
      const p1 = this.getMetricsList()
      const p2 = moTemplateService.getTemplate(id)


      return Promise.all([p1, p2]).then(ps => {
        if (ps[1].status == 200) {
          this.form = ps[1].data
          this.$set(this.form, 'offlineRuleId', this.form.offlineData? this.form.offlineData.id: null)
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
              row.persistence = findObject.persistence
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
            this.$set(this.form, 'offlineRuleId', this.form.offlineData? this.form.offlineData.id: null)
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
                row.persistence = findObject.persistence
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
        // this.indicatorPage.forEach(ip => {
        //   if(this.alarmRulePage[ip.indicator] && this.alarmRulePage[ip.indicator].length > 0) {
        //     this.$refs.indicatorTable.toggleRowSelection(ip, true)
        //   }
        // })
        for (let ip of this.indicatorPage) {
          if (
            this.alarmRulePage[ip.indicator] &&
            this.alarmRulePage[ip.indicator].length > 0
          ) {
            const target = this.alarmRulePage[ip.indicator].find(
              (item) => item.catInterval > ip.interval
            );

            if (target) {
              this.$message({
                message: `[${ip.label}]-[${target.label}]，复检频率不能大于采集频率`,
                type: "warning",
              });
              return;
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
          retryInterval: item.retryInterval,
          persistence: item.persistence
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

      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.form.offlineData = {
            id: this.form.offlineRuleId
          }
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
      console.log('this.activeIndicator:', this.activeIndicator);
      const indicatorRow = this.indicatorPage.find(item => item.indicator === this.activeIndicator)
      let catInterval = 15
      if(indicatorRow && indicatorRow.interval < catInterval) {
        catInterval = indicatorRow.interval
      }
      selection.forEach(item => {
        item.catInterval = catInterval
        this.alarmRulePage[this.activeIndicator].push(item)
      })
      // const indicatorRow = this.indicatorPage.find(ip => ip.indicator == this.activeIndicator)
      // this.$refs.indicatorTable.toggleRowSelection(indicatorRow, true)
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

      const systemNoticeMethod = this.noticeMethodOptions.find((item) => item.flag === "0");

      if (systemNoticeMethod) {
        this.newAlarmRuleForm.noticeMethodId = systemNoticeMethod.id;
      }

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
        alarmLevel: 5,
      }
      this.alarmRulePage = {}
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
      this.copyForm.label = (this.form.label + '复制').slice(0, 30)
    },
    async goBack() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$refs.form.clearValidate();
      this.mode = "review";

      if (this.oriId != null) {
        this.form.id = this.oriId;
        this.templateChange(this.oriId);
      }
    },
    // 新增模板规则页面
    saveConfirmRules() {
      this.$refs.newAlarmRuleForm.validate((valid) => {
        if (valid) {
          if (this.newAlarmRuleForm.noticeMethodId === "") {
            this.newAlarmRuleForm.noticeMethodId = null;
          }

          if(this.newAlarmRuleForm.faPkg){
            this.newAlarmRuleForm.faPkgId = this.newAlarmRuleForm.faPkg.id;
          }else{
            this.newAlarmRuleForm.faPkgId = null;
          }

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
                enable: true,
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
                messageFormat: "${资源名称} ${IP} ${告警规则}，当前值：${当前值}",
              }
              // this.templateChange(this.form.id)
              if(!this.alarmRulePage[this.activeIndicator]) {
                this.$set(this.alarmRulePage, this.activeIndicator, [])
              }

              const indicatorRow = this.indicatorPage.find(item => item.indicator === this.activeIndicator)

              let catInterval = 15
              if (indicatorRow && indicatorRow.interval < catInterval) {
                catInterval = indicatorRow.interval
              }

              res.data.catInterval = catInterval
              this.alarmRulePage[this.activeIndicator].push(res.data)
              // const indicatorRow = this.indicatorPage.find(ip => ip.indicator == this.activeIndicator)
              // this.$refs.indicatorTable.toggleRowSelection(indicatorRow, true)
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
    closeFaPkg() {
      this.newAlarmRuleForm.faPkg = null
    },
    openFaPkgDialog() {
      this.faPkgTableConfig.pageNum = 1
      this.dialogFaPkgVisible=true
    },
    getFaPkgList(config) {
      if(!config) {
        config = {filters: []}
      }
      faultAnalyzerService.queryFaultAnalyzerPageByResourceClass(this.newAlarmRuleForm.resourceClass,config).then(res => {
        if(res.status == 200) {
          this.faPkgPage = res.data.rows
          this.faPkgTableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    confirmFaPkg () {
      const selectedFaPkg = this.$refs.faPkgTable.getSelection()
      if (selectedFaPkg == null) {
        this.$message({
          message: '请选择故障分析器',
          type: 'warning'
        });
        return
      }
      this.newAlarmRuleForm.faPkg = selectedFaPkg
      this.dialogFaPkgVisible = false
    },
    delMoTemplate() {
      this.$hiteConfirm('确认删除吗?', '提示', {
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
    openSetting() {
      this.resourceDialogCfg.visible = true;
    },
    closeSetting() {
      this.resourceDialogCfg = getResourceDialogCfg();
      // 重新统计
      this.$refs.resourcePicker.count();
    },
    closeCopyDialog() {
      this.copyVisible = false
    },
    confirmCopy() {
      this.$refs.copyForm.validate((valid) => {
        if (valid) {
          this.copyLoading = true
          moTemplateService.copyTemplate(this.copyForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '成功',
                type: 'success'
              })
              this.getNodeTemplateList().then(() => {
                //NMS2-7081复制后应默认选中复制后的模板
                this.form.id = res.data.id;
                this.templateChange(res.data.id);
              })
              this.copyVisible = false
            } else {
              // this.$message.error(res.message)
              this.$errorTip(res.message)
            }
          }).finally(() => {
            this.copyLoading = false
          })
        } else {
          return false;
        }
      });
    },
    getResourceTreeData() {
      this.$refs.resourceTree.reload()
    },
    indicatorTableSelectionChange() {
      this.unsave = true
    },
    getOfflineRuleList() {
      return offlineRuleService.queryOfflineRulePage({
        filters: [],
        pageNum: 1,
        pageSize: 100,
        resourceClass: this.form.resourceClass
      }).then(res => {
        if (res.status == 200) {
          this.offlineRuleList = res.data.rows
          this.offlineRuleOptions = []
          this.offlineRuleList && this.offlineRuleList.length > 0 && this.offlineRuleList.forEach(item => {
            this.offlineRuleOptions.push({
              label: item.label,
              value: item.id,
            })
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.noticeMethodOptions = res.data.rows.map(
            (item) => {
              return {
                ...item,
                label: item.label,
                value: item.id,
              };
            }
          );
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getIndicatorList(config) {
      if(!config) {
        config = {filters: []}
      }
      config['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.snapshotIndicatorPage = res.data.rows
          this.snapshotIndicatorTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    closeSnapshotIndicator() {
      this.newAlarmRuleForm.snapshotIndicator = null
    },
    confirmSnapshotIndicator () {
      const selectedIndicator = this.$refs.snapshotIndicatorTable.getSelection()
      if (selectedIndicator == null) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.newAlarmRuleForm.snapshotIndicator = selectedIndicator
      this.dialogSnapshotIndicatorVisible = false
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column"
      } else {
        return "red-column"
      }
    },
  },
};
