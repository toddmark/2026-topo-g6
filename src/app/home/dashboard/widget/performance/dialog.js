import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import formDataService from "@/api/form/formDataService.js";
import formService from "@/api/form/formService";
import enumSelect from '@/app/components/enum/select';
import IndicatorSelect from '@/app/components/indicator/select/index.vue'

export default {
  name: 'widgetDialog',
  components: {
    resourceMeta,
    enumSelect,
    IndicatorSelect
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
          } else if(valueItem.resourceId == null && this.dashboardType == 'dashboard') {
            callback(new Error('有资源漏选！'));
            break;
          } else if(valueItem.indicatorName == null) {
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
      localData: JSON.parse(JSON.stringify(this.data)),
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
          { name: "resourceClass", label: "资源类型", type:"template", width:100, sortable:false}, 
          { name: "resourceId", label: "资源", type:"template", width:180, sortable:false}, 
          { name: "itemName", label: "指标项", type:"template", width:180, sortable:false}, 
          { name: "key", label: "键值", width:80, type:"template", sortable:false}, 
          { name: "alias", label: "别名", width:150, type:"input", sortable:false}, 
        ],
        operation: {
          width: 60,
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delRow }]
        },
      },
      resourceForm: {
        resourceClass: '',
        resourceId: null
      },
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
      resourceFormVisible: false,
    }
  },
  created() {
    this.getData()
  },
  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data))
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
        indicatorName: "",
        itemName: "",
        key: "",
        unit: "",
        alias: "",
        config: {
          resourceLabel: '',
          nameLabel: '',
          indicatorType: '',
          itemNameLabel: '',
          indicatorItemArr: []
        }
      })
    },
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.graphProps = this.localData.config.graphProps? this.localData.config.graphProps: []
        this.form.timeRange = this.localData.config.timeRange
        this.form.fewHours = this.localData.config.fewHours
        this.form.dateTimeRange = this.localData.config.dateTimeRange
        this.form.indicatorPageSelected = this.localData.config.indicatorPageSelected
      } else {
        this.form.id = this.localData.config.id
        widgetService.queryWidgetById(this.localData.config.id).then(res => {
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
    keyChange(row) {
      // row.alias = row.config.resourceLabel + '-' + row.config.nameLabel + '-' + row.config.itemNameLabel + '-' + row.key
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
    },
    indicatorItemChange(row, params) {
      if(params && params.length > 0) {
        row.indicatorName = params[0].name
        if(params.length > 1) {
          row.itemName = params[1].name 
          row.config.nameLabel = params[0].label
          row.config.indicatorType = params[0].type
          row.config.itemNameLabel = params[1].label
          row.config.indicatorItemArr = [row.indicatorName, row.itemName]
        } else {
          row.itemName = "" 
          row.config.nameLabel = ""
          row.config.indicatorType = ""
          row.config.itemNameLabel = ""
          row.config.indicatorItemArr = [row.indicatorName]
        }
      } else {
        row.indicatorName = ""
        row.itemName =  ""
        row.config.nameLabel = ''
        row.config.indicatorType = ''
        row.config.itemNameLabel = ''
        row.config.indicatorItemArr = []
      }
      row.key = ""
      row.unit = ""
      row.alias = ""
    }
  },
};