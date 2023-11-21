import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import formDataService from "@/api/form/formDataService.js";
import formService from "@/api/form/formService";
import enumSelect from '@/app/components/enum/select';

export default {
  name: 'widgetDialog',
  components: {
    resourceMeta,
    enumSelect
  },
  props: {
    data: {
      type: Object
    },
    dashboardType: {
      type: String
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
        if(this.form.dateTimeRange == null || this.form.dateTimeRange == '') {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkIndicatorPageSelected = (rule, value, callback) => {
      if (value === null || value.length == 0) {
        callback(new Error('请添加性能指标'));
      } else  {
        for(let i = 0; i < value.length; i++) {
          const valueItem = value[i]
          if(valueItem.resourceClass == null || valueItem.resourceClass == '') {
            callback(new Error('有资源类型漏选！'));
            break;
          } else if(valueItem.resourceId == null) {
            callback(new Error('有资源漏选！'));
            break;
          } else if(valueItem.indicatorId == null) {
            callback(new Error('有指标漏选！'));
            break;
          } else if(valueItem.itemName == null || valueItem.itemName == '') {
            callback(new Error('有指标项漏选！'));
            break;
          } else if(valueItem.config.indicatorType == 'collection' && (valueItem.key == null || valueItem.key == '' )) {
            callback(new Error('有键值未填写！'));
            break;
          }
        }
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
        graphProps: ['showUnit', 'showLegend'],
        timeRange: '1',
        fewHours: 1,
        dateTimeRange: null,
        indicatorPageSelected: []
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        indicatorPageSelected: [
          { required: true, validator: checkIndicatorPageSelected, trigger: 'change' }
        ],
        timeRange: [
          { required: true, validator: checkTimeRange, trigger: 'change' }
        ]
      },
      timeRangeOptions: [
        { value: '1', label: '近24小时'},
        { value: '3', label: '近3天'},
        { value: '7', label: '近7天'},
        { value: '30', label: '近30天'},
        { value: 'custom', label: '自定义'},
        { value: 'few', label: '最近'},
      ],
      indicatorSelectedConfig: {
        selectMode: false,
        columns: [
          { name: "resourceClass", label: "资源类型", type:"template", width:180, sortable:false}, 
          { name: "resourceId", label: "资源", type:"template", width:180, sortable:false}, 
          { name: "itemName", label: "指标项", type:"template", width:150, sortable:false}, 
          { name: "key", label: "键值", width:100, type:"template", sortable:false}, 
          { name: "alias", label: "别名", width:180, type:"input", sortable:false}, 
        ],
        operation: {
          width: 60,
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delRow }]
        },
      },
      indicatorPage: [],
      newMetricsVisible: false,
      resourceForm: {
        resourceClass: '',
        resourceId: null
      },
      newMetricsForm: {
        indicatorId: null,
        nameType: '',
        itemName: "",
      },
      newMetricsRules: {
        indicatorId: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        // itemName: [
        //   { required: true, message: '请选择指标项', trigger: 'change' }
        // ],
      },
      metricsItemsColumns: [],
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
      resource: {
        config: {},
        page: [],
      },
      currIndicatorRow: null,
      indicatorItemTableConfig: {
        selectMode: 'single',
        columns: [
          { name: "name", label: "指标项标识", width: 100, sortable: false },
          { name: "label", label: "指标项名称", width: 100, sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'enum', enum: "monitor_indicator_data_type", sortable: false },
          { name: "isCounter", label: "计算类型", width: 100, type: 'enum', options: this.is_counter_options, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false }
        ],
        sort: {},
      },
      indicatorItemTableConfigCollection: {
        selectMode: 'single',
        columns: [
          { name: "name", label: "指标项标识", width: 100, sortable: false },
          { name: "label", label: "指标项名称", width: 100, sortable: false },
          { name: "isKey", label: "唯一", width: 60, widthFixed:true, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'enum', enum: "monitor_indicator_data_type", sortable: false },
          { name: "isCounter", label: "计算类型", width: 100, type: 'enum', options: this.is_counter_options, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false }
        ],
        sort: {},
      },
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
      resourceFormVisible: false,
    }
  },
  created() {
    this.getData()
  },
  watch: {
    data(val) {
      this.getData()
    },
  },
  methods: {
    addIndicatorItem() {
      if(this.form.indicatorPageSelected && this.form.indicatorPageSelected.length >= 6) {
        this.$message({
          message: '最多添加6个指标项',
          type: 'warning'
        });
        return
      }
      this.form.indicatorPageSelected.push({
        resourceClass: "",
        resourceId: null,
        indicatorId: null,
        itemName: "",
        key: "",
        unit: "",
        alias: "",
        config: {
          resourceLabel: '',
          nameLabel: '',
          indicatorType: '',
          itemNameLabel: ''
        }
      })
    },
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.graphProps = this.data.config.graphProps? this.data.config.graphProps: []
        this.form.timeRange = this.data.config.timeRange
        this.form.fewHours = this.data.config.fewHours
        this.form.dateTimeRange = this.data.config.dateTimeRange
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
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
    timeRangeChange(val) {
      if(val === 'custom') {
        this.form.dateTimeRange = null
      } else if(val === 'few') {
        this.form.fewHours = 1
      }
    },
    popMetricsDialog(row) {
      if (row.resourceClass == null || row.resourceClass == '') {
        this.$message({
          message: '请选择资源类型',
          type: 'warning'
        });
        return
      }

      this.newMetricsForm.indicatorId = row.indicatorId
      this.newMetricsForm.nameType = row.config.indicatorType
      this.newMetricsForm.itemName = row.itemName
      this.currIndicatorRow = row
      if(this.newMetricsForm.indicatorId != null) {
        this.indicatorMetricsChange(this.newMetricsForm.indicatorId)
      }

      const config = {
        filters: [],
        selectClass: row.resourceClass,
        pageNum: 1,
        pageSize: 10000
      }
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows
          this.newMetricsVisible = true
        } else {
          this.$message.error(res.message);
        }
      })
      
    },
    indicatorMetricsChange(val) {
      if(val != null && val != '') {
        metricsService.getMetrics(val).then(res => {
          if(res.status == 200) {
            this.newMetricsForm.nameType = res.data.type
            this.metricsItemsColumns = res.data.items.filter(item => item.isPerformance)
          } else {
            this.$message.error(res.message);
          }
        })
      } else {
        this.metricsItemsColumns = []
      }
    },
    closeMetricsDialog() {
      this.newMetricsVisible = false
      this.currIndicatorRow = null
    },
    confirmNewMetrics() {
      let selection = this.$refs.metricsItemsTable.getSelection();
      if (selection == null) {
        this.$message({
          message: '请选择指标项',
          type: 'warning'
        });
        return
      }
      this.$refs.newMetricsForm.validate((valid) => {
        if (valid) {
          if(this.form.indicatorPageSelected.findIndex(item => {
              if(this.newMetricsForm.nameType == 'struct' && this.currIndicatorRow.resourceId == item.resourceId && this.newMetricsForm.indicatorId == item.indicatorId && selection.name == item.itemName) {
                return true
              }
              return false
            }) >= 0) {
            this.$message({
              message: '指标项【' + selection.label + '】已经存在，不能添加！',
              type: 'warning'
            });
            return
          }

          this.currIndicatorRow.indicatorId = this.newMetricsForm.indicatorId
          this.currIndicatorRow.itemName = selection.name 
          const indicator = this.indicatorPage.find(item => item.id == this.newMetricsForm.indicatorId)
          this.currIndicatorRow.config.nameLabel = indicator.label
          this.currIndicatorRow.config.indicatorType = indicator.type
          this.currIndicatorRow.config.itemNameLabel = selection.label

          this.newMetricsVisible = false
        } else {
          return false;
        }
      })
    },
    keyChange(row) {
      // row.alias = row.config.resourceLabel + '-' + row.config.nameLabel + '-' + row.config.itemNameLabel + '-' + row.key
    },
    closeIndicatorItemName(row) {
      row.indicatorId = null
      row.itemName =  ""
      row.key = ""
      row.unit = ""
      row.alias = ""
      row.config.nameLabel = ''
      row.config.indicatorType = ''
      row.config.itemNameLabel = ''
    },
    openResourceDialog(row) {
      if (row.resourceClass == null || row.resourceClass == '') {
        this.$message({
          message: '请选择资源类型',
          type: 'warning'
        });
        return
      }
      this.resourceForm.resourceClass = row.resourceClass
      this.resourceForm.resourceId = row.resourceId
      this.currIndicatorRow = row
      if(this.resourceForm.resourceClass != null && this.resourceForm.resourceClass != '') {
        this.indicatorResourceClassChange(this.resourceForm.resourceClass)
      }
      this.resourceFormVisible = true
    },
    closeResourceDialog() {
      this.resourceFormVisible = false
      this.currIndicatorRow = null
    },
    confirmResource() {
      let selection = this.$refs.resourceTable.getSelection();
      if (selection == null) {
        this.$message({
          message: '请选择资源',
          type: 'warning'
        });
        return
      }
      this.currIndicatorRow.resourceId = selection.id
      this.resourceForm.resourceId = selection.id
      this.currIndicatorRow.config.resourceLabel = selection.label
      this.resourceFormVisible = false
    },
    closeIndicatorResource(row) {
      row.resourceId = null
      row.config.resourceLabel = ''
    },
    indicatorResourceClassChange(val) {
      this.resourceForm.resourceId = null
      if (val == null || val == "") {
        this.resource.config = {}
        this.resource.page = []
        return;
      }
      let meta = val
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      formService.get(formName).then(res => {
        if (res.status == 200) {
          this.resource.config = this.__parseTableConfig(res.data.tableConfig, {});
          this.resource.config.selectMode = 'single'
          this.$refs.resourceTable.reloadData()
        } else {
          this.$error("加载表单失败", res);
        }
      }).catch(err => {
        this.$error("加载表单失败", err);
      });
    },
    loadResourcePage(config) {
      let meta = this.resourceForm.resourceClass
      if (meta == null || meta == "") {
        this.resource.config = {}
        this.resource.page = []
        return;
      }
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      formDataService.page(formName, config, this.resourceForm.resourceClass).then(res => {
        if (res.status == 200) {
          this.resource.page = res.data.rows;
          this.resource.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    delRow(row, index) {
      this.form.indicatorPageSelected.splice(index, 1)
    }
  },
};