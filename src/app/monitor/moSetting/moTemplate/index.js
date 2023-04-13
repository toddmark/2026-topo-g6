import LeftRightTemplate from '@/components/template/left-right-template';
import moTemplateService from "@/api/monitor/moSetting/moTemplate/moTemplateService.js";
import metricsService from '@/api/monitor/moSetting/metrics/metricsService.js';
import alarmRuleService from '@/api/monitor/moSetting/alarmRule/alarmRuleService.js';
import ResourceTree from '@/app/components/resourceTree'
import CasCader from '@/app/components/cascader'

export default {
  name: 'moTemplate',
  components: {
    LeftRightTemplate,
    ResourceTree,
    CasCader
  },
  data() {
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
        detectors: []
      },
      templateList: [],
      templateOptions: [],
      indicatorTableConfig: {
        selectMode: "multi",
        columns:[
          { name: 'arrow', type: 'expand', sortable: false, width:50 },
          { name: "indicator", label: "采集指标标识", width:100},
          { name: "label", label: "采集指标名称", width:120, type:"template" },
          { name: "interval", label: "采集频率", width:100}
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      indicatorTableConfigOp: {
        selectMode: "multi",
        columns:[
          { name: 'arrow', type: 'expand', sortable: false, width:50 },
          { name: "indicator", label: "采集指标标识", width:100},
          { name: "label", label: "采集指标名称", width:120, type:"template" },
          { name: "interval", label: "采集频率", width:100}
        ],
        operation:{
          width: 60,
          actions: [
            {name: "setting", label: "高级设置", icon: "setting", permission: "monitor:indicator:edit", act: this.indicatorSetting}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      indicatorPage: [],
      isNameRepeated: false,
      tempData: {},
      getRowKeys(row) {
        return row["id"]
      },
      rules: {
        label: [
          { required: true, message: '请输入监控模板', trigger: 'blur' }
        ],
      },
      indicatorRules: {
        interval: [
          { required: true, message: '请输入采样频率', trigger: 'blur' }
        ],
      },
      alarmRuleTableConfig: {
        selectMode: false,
        columns:[
          { name: "label", label: "规则名称", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:80},
        ],
        operation:{
          width: 80,
          actions: [
            {name: "del", label: "删除", icon: "account-del", isPermission: false, act: this.delAlarmRule}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        hideEmptyImg: true,
        stripe: false
      },
      alarmRulePage: {},
      detectorsPageObj: {},
      activeNames: ['1', '2'],
      code: '',
      dialogSetIndicatorVisible: false,
      dialogRulesVisible: false,
      activeIndicator: null,
      selectRulesTableConfig: {
        selectMode: "multi",
        columns:[
          { name: "label", label: "规则名称", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:80},
          { name: "manualRecover", label: "人工恢复", type: 'template', width:80},
          { name: "indicator", label: "指标", width:120, type: 'template'}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      selectRulesPage: []
    }

  },
  watch: {
    filterText(val) {
      this.$refs.resourceTree.filter(val);
    },
  },
  created() {
  },
  methods: {
    delAlarmRule() {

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
    indicatorSetting(row) {
      this.dialogSetIndicatorVisible = true
      this.tempData = JSON.parse(JSON.stringify(row))
    },
    getFirstLeaf(data) {
      this.form.resourceClass = data.name
      this.getNodeTemplateList().then(() => {
        this.getCurrentForm()
      })
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
    },
    getMetricsList() {
      const config = { filters: [], pageNum: 1, pageSize: 1000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.form.resourceClass }
      return metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows.map(row => ({
            id: undefined,
            indicator: row.name,
            label: row.label,
            interval: 300,
            retries: undefined,
            retryInterval: 0,
            indicatorId: row.id,
          }))
          this.indicatorTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    moNodeClick(data) {
      this.form.resourceClass = data.name
      this.getNodeTemplateList().then(() => {
        this.getCurrentForm()
      })
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id);
      })
    },
    templateChange() {
      moTemplateService.getTemplate(this.form.id).then(res => {
        if (res.status == 200) {
          this.form = res.data
          this.alarmRulePage = {}
          this.form.detectors.forEach(detector => {
            if(!this.alarmRulePage[detector.indicator]) {
              this.$set(this.alarmRulePage, detector.indicator, [])
            }
            this.alarmRulePage[detector.indicator].push(detector)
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
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getCurrentForm() {
      return this.getMetricsList().then(() => {
        let currId = null
        if(this.templateList.length > 0) {
          for(const v of this.templateList.values()) {
            if(v.isDefault) {
              currId = v.id
              break
            }
          }
          if(!currId) {
            currId = this.templateList[0].id
          }
          moTemplateService.getTemplate(currId).then(res => {
            if (res.status == 200) {
              this.form = res.data
              this.alarmRulePage = {}
              this.form.detectors.forEach(detector => {
                if(!this.alarmRulePage[detector.indicator]) {
                  this.$set(this.alarmRulePage, detector.indicator, [])
                }
                this.alarmRulePage[detector.indicator].push(detector)
              })
              this.indicatorPage.forEach(row => {
                const findObject = this.form.indicators.find((v) => v.indicator === row.indicator)
                if(findObject) {
                  row.id = findObject.id
                  row.interval = findObject.interval
                  row.retries = findObject.retries
                  row.retryInterval = findObject.retryInterval
                  this.$refs.indicatorTable.toggleRowSelection(row, true)
                }
              })
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          this.form = {
            id: null,
            label: "",
            resourceClass: this.form.resourceClass,
            isDefault: false,
            flag: "1",
            description: "",
            updatedTime: "",
            indicators: [],
            detectors: []
          }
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
              value: item.id
            })
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    saveMoTemplate() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if(this.$refs.indicatorTable.getSelection().length > 0) {
            this.form.indicators = this.$refs.indicatorTable.getSelection().map(item => ({
              id: item.id,
              indicator: item.indicator,
              interval: item.interval,
              retries: item.retries,
              retryInterval: item.retryInterval
            }))
            this.form.detectors = []
            this.$refs.indicatorTable.getSelection().forEach(item => {
              if(this.alarmRulePage[item.indicator] && this.alarmRulePage[item.indicator].length > 0) {
                this.form.detectors.push(...this.alarmRulePage[item.indicator])
              }
            })
          }
          if(this.mode === 'add') {
            moTemplateService.saveTemplate(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
              } else {
                this.$message.error(res.message)
              }
            })
          } else {
            moTemplateService.editTemplate(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
              } else {
                this.$message.error(res.message)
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
      config.filters = [{ column: 'indicator', comparison: "eq", params: this.activeIndicator, condition: "and" }]
      config.resourceClass = this.form.resourceClass
      alarmRuleService.queryAlarmRuleList(config).then(res => {
        if(res.status == 200) {
          this.selectRulesPage = res.data.rows
          this.selectRulesTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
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
      }
      selection.forEach(item => {
        item.id = undefined
        this.alarmRulePage[this.activeIndicator].push(item)
      })
      this.dialogRulesVisible = false
    },
    selectRules(indicator) {
      this.dialogRulesVisible = true
      this.activeIndicator = indicator
    },
    newRules(indicator) {
      this.activeIndicator = indicator
    },
    setToDefault() {
      moTemplateService.setTemplateToDefault(this.form.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '成功',
            type: 'success'
          })
          this.templateChange()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    toAdd() {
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
        detectors: []
      }
      this.$refs.indicatorTable.clearSelection();
    },
    toEdit() {
      this.mode = 'edit'
    }
  },
};