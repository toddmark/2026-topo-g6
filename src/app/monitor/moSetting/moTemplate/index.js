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
        id: null,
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
          width: 150,
          actions: [
            {name: "setting", label: "高级设置", icon: "account-edit", permission: "monitor:indicator:edit", act: this.indicatorSetting}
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
          { name: "name", label: "规则名称", width:100},
          { name: "status", label: "状态", type:"template", width:80}, 
          { name: "type", label: "告警类型", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:80},
        ],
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
          { name: "name", label: "规则名称", width:100},
          { name: "status", label: "状态", type:"template", width:80}, 
          { name: "type", label: "告警类型", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:80},
          { name: "manRecover", label: "人工恢复", type: 'template', width:80},
          { name: "templateName", label: "监控模板", width:120, type:"router", router: {name: "dispatchDetail", params: "templateId"}}, 
          { name: "metricsName", label: "指标", width:120, type: 'template'}, 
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
    getEnableStatusColor(status) {
      if (status == "1") {
        return "green-column"
      } else {
        return "red-column"
      }
    },
    getLevelStatusColor(level) {
      if (level == "提示") {
        return "blue-column"
      } else if (level == "严重") {
        return "yellow-column"
      } else if (level == "正常") {
        return "green-column"
      } else if (level == "紧急") {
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
            interval: undefined,
            retries: undefined,
            retryInterval: undefined,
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
    getCurrentForm() {
      return this.getMetricsList().then(() => {
        let flag = false
        if(this.templateList.length > 0) {
          for(const v of this.templateList.values()) {
            if(v.isDefault) {
              flag = true
              this.form = v
              break
            }
          }
          if(!flag) {
            this.form = this.templateList[0]
          }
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
          }
          if(this.mode === 'add') {
            moTemplateService.saveTemplate(this.form)
          } else {
            moTemplateService.editTemplate(this.form)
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
      config.selectClass = this.form.resourceClass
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
        this.alarmRulePage[this.activeIndicator].push(item)
      })
      this.dialogRulesVisible = false
    },
    selectRules(indicator) {
      debugger
      this.dialogRulesVisible = true
      this.activeIndicator = indicator
    },
    newRules(indicator) {
      this.activeIndicator = indicator
    },
    setToDefault() {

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
    },
    toEdit() {
      this.mode = 'edit'
    }
  },
};