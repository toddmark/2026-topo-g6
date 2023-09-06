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
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'concerned_indicators',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
        indicatorType: 'struct',
        indicators: null,
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '请选择资源', trigger: 'change' }
        ],
        indicatorType: [
          { required: true, message: '请选择指标分类', trigger: 'change' }
        ],
        indicators: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
      },
      activeNames: ['1', '2'],
      dialogIndicatorVisible: false,
      tableConfig: {
        selectMode: null,
        refresh: {
          topics: "monitor_indicator"
        },
        columns:[
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", search: false, width:80}, 
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      showIndicatorsVisible: true,
    }
  },
  created() {
    this.tableConfig.selectMode = this.form.indicatorType === 'struct'? 'multi': this.form.indicatorType === 'collection'? 'single': false
    this.getData()
  },
  computed: {
  },
  watch: {
    data(val) {
      this.getData()
    },
    'form.indicatorType': {
      handler(v) {
        if(v === 'struct') {
          this.tableConfig.selectMode = 'multi'
        } else if(v === 'collection') {
          this.tableConfig.selectMode = 'single'
        } else {
          this.tableConfig.selectMode = false
        }
      }
    }
  },
  methods: {
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.resourceClass = this.data.config.resourceClass
        this.form.resourceId = this.data.config.resourceId
        this.form.indicatorType = this.data.config.indicatorType
        this.form.indicators = this.data.config.indicators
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
    getMetricsList(config) {
      let tempConfig = JSON.parse(JSON.stringify(config))
      if(!tempConfig) {
        tempConfig = {filters: []}
      }
      if(this.form.indicatorType != null && this.form.indicatorType != '') {
        tempConfig.filters.push({
          "column": "type",
          "comparison": "EQ",
          "params": this.form.indicatorType,
          "condition": "AND"})
      }
      tempConfig['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(tempConfig).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    closeIndicator(item) {
      const index = this.form.indicators.findIndex(i => {
        return i.name === item.name
      })
      if(index >= 0) {
        this.form.indicators.splice(index, 1)
      }
    },
    openIndicatorDialog() {
      this.dialogIndicatorVisible = true
      this.$nextTick(() => {
        this.$refs.table.reloadData()
      })
    },
    confirmIndicator() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }

      if(this.form.indicatorType === 'struct') {
        this.form.indicators = selection
      } else {
        this.form.indicators = selection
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
    indicatorTypeChange() {
      this.showIndicatorsVisible = false
      if(this.form.indicatorType === 'struct') {
        this.form.indicators = []
      } else {
        this.form.indicators = null
      }
      this.$nextTick(() => {
        this.showIndicatorsVisible = true
      })
    },
    resourceClassChange() {
      this.form.resourceId = null
      if(this.form.indicatorType === 'struct') {
        this.form.indicators = []
      } else {
        this.form.indicators = null
      }
    }
  },
};