import widgetService from '@/api/home/widget/widgetService.js';
import ResourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import ResourceSelect from "@/app/components/resource/select/index.vue";

export default {
  name: 'widgetDialog',
  components: {
    ResourceMeta,
    ResourceSelect
  },
  props: {
    data: {
      type: Object
    }
  },
  data() {
    const checkTimeRange = (rule, value, callback) => {
      if (value === null || value === '') {
        callback(new Error('请选择时间范围'));
      } else if (value === 'few') {
        if(this.form.fewHours == null || this.form.fewHours == '' || this.form.fewHours <= 0) {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else if (value === 'custom') {
        if(this.form.beginTime == null || this.form.endTime == null) {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'performance',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
        timeRange: '1',
        beginTime: null,
        endTime: null,
        fewHours: 1,
        dateTimeRange: null,
        indicatorPageSelected: []
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        resourceId: [
          // { required: true, message: '请选择实例', trigger: 'change' }
        ],
        indicatorPageSelected: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        timeRange: [
          { required: true, validator: checkTimeRange, trigger: 'change' }
        ]
      },
      activeNames: ['1', '2'],
      dialogIndicatorVisible: false,
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_indicator"
        },
        columns:[
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", search: false, width:80}, 
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      timeRangeOptions: [
        { value: '1', label: '近24小时'},
        { value: '3', label: '近3天'},
        { value: '7', label: '近7天'},
        { value: '30', label: '近30天'},
        { value: 'custom', label: '自定义'},
      ],
      timeRangeForm: {
        dateTimeRange: null
      },
      timeRangeRules: {
        dateTimeRange: [
          { required: true, message: '请选择时间范围', trigger: 'change' }
        ],
      },
      timeSelectVisible: false,
      indicatorSelectedConfig: {
        selectMode: null,
        columns: [
          { name: "indicatorLabel", label: "指标", width:150, sortable:false}, 
          { name: "itemLabel", label: "指标项", width:150, sortable:false}, 
          { name: "keyValue", label: "键值", width:150, sortable:false}, 
          { name: "alias", label: "别名", width:150, sortable:false}, 
        ],
        stripe: false
      },
      indicatorTableConfig: {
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
        stripe: false
      },
      indicatorPage: [],
      newMetricsVisible: false,
      newMetricsForm: {
        indicatorId: null,
        indicatorName: '',
        indicatorLabel: '',
        indicatorType: '',
        itemName: '',
        itemLabel: '',
        unit: '',
        keyValue: '',
        alias: '--',
        aliasNames: '--'
      },
      newMetricsRules: {
        indicatorName: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        itemName: [
          { required: true, message: '请选择指标项', trigger: 'change' }
        ],
        alias: [
          { required: true, message: '请输入别名', trigger: 'blur' }
        ]
      },
      newMetricsCollectionRules: {
        indicatorName: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        itemName: [
          { required: true, message: '请选择指标项', trigger: 'change' }
        ],
        keyValue: [
          { required: true, message: '请输入键值', trigger: 'blur' }
        ],
        indicatorName: [
          { required: true, message: '请输入别名', trigger: 'blur' }
        ]
      },
      metricsItemsColumns: [],
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
    }
  },
  created() {
    this.getData()
  },
  watch: {
    data(val) {
      this.getData()
    },
    'timeRangeForm.dateTimeRange': {
      handler(val) {
        this.form.dateTimeRange = val
      }
    },
    'newMetricsForm.indicatorId': {
      handler(val) {
        if(val == null || val == '') {
          this.metricsItemsColumns = []
        } else {
          this.getMetricsItems(val)
        }
      }
    },
    'newMetricsForm.indicatorLabel': {
      handler(val) {
        const as = this.newMetricsForm.alias.split('-')
        as[0] = val
        if(this.newMetricsForm.indicatorType === 'struct') {
          this.newMetricsForm.alias = as[0] + '-' + as[1]
        } else {
          this.newMetricsForm.alias = as.join('-')
        }
      }
    },
    'newMetricsForm.indicatorName': {
      handler(val) {
        const asNames = this.newMetricsForm.aliasNames.split('-')
        asNames[0] = val
        if(this.newMetricsForm.indicatorType === 'struct') {
          this.newMetricsForm.aliasNames = asNames[0] + '-' + asNames[1]
        } else {
          this.newMetricsForm.aliasNames = asNames.join('-')
        }
      }
    },
    'newMetricsForm.itemLabel': {
      handler(val) {
        const as = this.newMetricsForm.alias.split('-')
        as[1] = val
        if(this.newMetricsForm.indicatorType === 'struct') {
          this.newMetricsForm.alias = as[0] + '-' + as[1]
        } else {
          this.newMetricsForm.alias = as.join('-')
        }
      }
    },
    'newMetricsForm.itemName': {
      handler(val) {
        const asNames = this.newMetricsForm.aliasNames.split('-')
        asNames[1] = val
        if(this.newMetricsForm.indicatorType === 'struct') {
          this.newMetricsForm.aliasNames = asNames[0] + '-' + asNames[1]
        } else {
          this.newMetricsForm.aliasNames = asNames.join('-')
        }
      }
    },
    'newMetricsForm.keyValue': {
      handler(val) {
        if(this.newMetricsForm.indicatorType === 'collection') {
          const as = this.newMetricsForm.alias.split('-')
          const asNames = this.newMetricsForm.aliasNames.split('-')
          as[2] = val
          asNames[2] = val
          this.newMetricsForm.alias = as.join('-')
          this.newMetricsForm.aliasNames = asNames.join('-')
        }
      }
    }
  },
  methods: {
    popMetricsDialog() {
      this.newMetricsVisible = true
      this.newMetricsForm = {
        indicatorId: null,
        indicatorName: '',
        indicatorLabel: '',
        indicatorType: '',
        itemName: '',
        itemLabel: '',
        unit: '',
        keyValue: '',
        alias: '--'
      }
    },
    openDialogIndicator() {
      this.dialogIndicatorVisible=true
      this.$nextTick(() => {
        this.$refs.indicatorTable.reloadData()
      })
    },
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.resourceClass = this.data.config.resourceClass
        this.form.resourceId = this.data.config.resourceId
        this.form.timeRange = this.data.config.timeRange
        this.form.beginTime = this.data.config.beginTime
        this.form.endTime = this.data.config.endTime
        this.form.fewHours = this.data.config.fewHours
        this.form.dateTimeRange = this.data.config.dateTimeRange
        if(this.form.timeRange === 'custom') {
          this.timeRangeForm.dateTimeRange = this.form.dateTimeRange
        }
        this.form.indicatorPageSelected = this.data.config.indicatorPageSelected
      } else {
        this.form.id = this.data.config.id
        widgetService.queryWidgetById(this.data.config.id).then(res => {
          if(res.status == 200) {
            this.form.label = res.data? res.data.label: ''
          } else {
            this.$message.error(res.message);
          }
        })
      }
    },
    confirmIndicator() {
      let selection = this.$refs.indicatorTable.getSelection();
      if(selection == null || selection.length == 0) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.newMetricsForm.indicatorId = selection.id
      this.newMetricsForm.indicatorLabel = selection.label
      this.newMetricsForm.indicatorName = selection.name
      this.newMetricsForm.indicatorType = selection.type
      this.newMetricsForm.itemName = ''
      this.newMetricsForm.itemLabel = ''
      this.newMetricsForm.unit = ''
      this.newMetricsForm.keyValue = ''
      if(this.newMetricsForm.indicatorType === 'struct') {
        this.newMetricsForm.alias = this.newMetricsForm.indicatorLabel + '-'
        this.newMetricsForm.aliasNames = this.newMetricsForm.indicatorName + '-'
      } else {
        this.newMetricsForm.alias = this.newMetricsForm.indicatorLabel + '--'
        this.newMetricsForm.aliasNames = this.newMetricsForm.indicatorName + '--'
      }
      this.dialogIndicatorVisible = false
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
    confirmTimeRange() {
      this.$refs.timeRangeForm.validate((valid) => {
        if (valid) {
          this.timeSelectVisible = false
          this.form.beginTime = new Date(this.timeRangeForm.dateTimeRange[0]).getTime()
          this.form.endTime = new Date(this.timeRangeForm.dateTimeRange[1]).getTime()
          this.$refs.form.validateField('timeRange');
          this.timeRangeForm.dateTimeRange = null
        } else {
          return false;
        }
      })
    },
    timeRangeClose() {
      this.timeRangeForm.dateTimeRange = null
      this.timeSelectVisible = false
    },
    focusValid(e) {
      e.target.value = e.target.value.replace(/[^\d]/g,'')
      if(e.target.value.startsWith('0')) {
        e.target.value = e.target.value.substring(1)
      }
      if(e.key == '.') {
        return
      }
      this.form.fewHours = e.target.value
    },
    fewHoursBlur() {
      this.$refs.form.validateField('timeRange');
    },
    timeRangeChange(val) {
      if(val === 'custom') {
        this.timeSelectVisible = true
      }
    },
    customClick() {
      if(this.form.timeRange == 'custom') {
        this.timeSelectVisible = true
      }
    },
    getIndicatorList(config) {
      if(!config) {
        config = {filters: []}
      }
      config['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows
          this.indicatorTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getMetricsItems(indicatorId) {
      metricsService.getMetrics(indicatorId).then(res => {
        if(res.status == 200) {
          this.metricsItemsColumns = res.data.items
        } else {
          this.$message.error(res.message);
        }
      })
    },
    confirmNewMetrics() {
      this.$refs.newMetricsForm.validate((valid) => {
        if (valid) {
          console.log('this.newMetricsForm.aliasNames:', this.newMetricsForm.aliasNames);
          console.log('this.form.indicatorPageSelected:', this.form.indicatorPageSelected);
          if(this.form.indicatorPageSelected.findIndex(item => item.aliasNames === this.newMetricsForm.aliasNames) >= 0) {
            this.$message({
              message: '指标项【' + this.newMetricsForm.itemLabel + '】已经存在，不能添加！',
              type: 'warning'
            });
            return
          }
          this.form.indicatorPageSelected.push({
            indicatorId: this.newMetricsForm.indicatorId,
            indicatorName: this.newMetricsForm.indicatorName,
            indicatorLabel: this.newMetricsForm.indicatorLabel,
            indicatorType: this.newMetricsForm.indicatorType,
            itemName: this.newMetricsForm.itemName,
            itemLabel: this.newMetricsForm.itemLabel,
            unit: this.newMetricsForm.unit,
            keyValue: this.newMetricsForm.keyValue,
            alias: this.newMetricsForm.alias,
            aliasNames: this.newMetricsForm.aliasNames,
          })
          this.newMetricsVisible = false
        } else {
          return false;
        }
      })
    },
    metricsItemChange(val) {
      if(val != null && val != '') {
        const ret = this.metricsItemsColumns.find(item => item.name === val)
        if(ret) {
          this.newMetricsForm.itemLabel = ret.label
          this.newMetricsForm.unit = ret.unit
        }
      }
    },
    resourceClassChange() {
      this.form.resourceId = null
      this.form.indicatorPageSelected = []
    }
  },
};