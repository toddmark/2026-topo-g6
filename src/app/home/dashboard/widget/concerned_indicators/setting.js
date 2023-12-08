import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import resourcePicker from "@/app/components/resource/picker/index.vue";
import indicatorSelect from "@/app/components/indicator/select/index.vue";

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker,
    indicatorSelect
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
    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "",
      form: {
        id: 0,
        name: 'concerned_indicators',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceClass: '',
        resourceId: null,
        indicator: null,
        indicatorItem: [],
        orderItem: null,
        orderType: 'asc',
        isPage: false,
        defaultPageSize: 10,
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
        indicator: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        indicatorItem: [
          { required: true, message: '请选择指标项', trigger: 'change' }
        ],
      },
      dialogIndicatorVisible: false,
      tableConfig: {
        selectMode: 'single',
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
      },
      page: [],
      orderTypeOptions: [{label: '升序', value: 'asc'}, {label: '降序', value: 'desc'}],
      pageSizeOptions: [{label: '15条/页', value: 15 }, {label: '30条/页', value: 30 }, {label: '50条/页', value: 50 }, {label: '100条/页', value: 100 }],
      indicatorItemTableConfig: {
        selectMode: 'multi',
        dragRow: true,
        columns:[
          { name: "name", label: "指标项标识", width: 100, type: 'input', sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "alias", label: "别名", width:150, type:"input", sortable:false},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      metricsItemsColumns: []
    }
  },
  created() {
    this.getData()
  },
  computed: {
    orderItemOptions() {
      const metricsItemsColumnsOjb = {}
      this.metricsItemsColumns.forEach(item => {
        metricsItemsColumnsOjb[item.value] = item.label
      })
      return this.form.indicatorItem && this.form.indicatorItem.length > 0? this.form.indicatorItem.map(v => {
        const label = metricsItemsColumnsOjb[v]
        return {
          label: label,
          value: v
        }
      }): []
    }
  },
  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    },
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resourceClass = this.localData.config.resourceClass
        this.form.resourceId = this.localData.config.resourceId
        this.form.indicator = this.localData.config.indicator
        this.form.indicatorItem = this.localData.config.indicatorItem
        this.form.orderItem = this.localData.config.orderItem
        this.form.orderType = this.localData.config.orderType
        this.form.isPage = this.localData.config.isPage
        this.form.defaultPageSize = this.localData.config.defaultPageSize
        if(this.form.indicator != null) {
          this.getMetricsItems(this.form.indicator.id)
        }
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
    resourceClassChange() {
      // this.form.resourceId = null
      this.form.indicator = null
      this.metricsItemsColumns = []
      this.form.indicatorItem = []
      this.form.orderItem = null
    },
    getMetricsList(config) {
      let tempConfig = JSON.parse(JSON.stringify(config))
      if(!tempConfig) {
        tempConfig = {filters: []}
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
    getMetricsItems(indicatorId) {
      return metricsService.getMetrics(indicatorId).then(res => {
        if(res.status == 200) {
          // this.metricsItemsColumns = res.data.items.map(item => ({
          //   label: item.label,
          //   value: item.name
          // }))
          this.metricsItemsColumns = res.data.items
        } else {
          this.$message.error(res.message);
        }
      })
    },
    closeIndicator(item) {
      this.form.indicator = null
      this.metricsItemsColumns = []
      this.form.indicatorItem = []
      this.form.orderItem = null
    },
    openIndicatorDialog() {
      if(this.form.resourceClass == null || this.form.resourceClass == '') {
        this.$message({
          message: '请选择资源类型',
          type: 'warning'
        });
        return
      }
      this.dialogIndicatorVisible = true
      this.$nextTick(() => {
        this.$refs.indicatorTable.reloadData()
      })
    },
    confirmIndicator() {
      let selection = this.$refs.indicatorTable.getSelection();
      if(!selection || selection.length == 0) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.form.indicator = selection
      if(this.form.indicator == null || this.form.indicator.id == null || this.form.indicator.id == '') {
        this.metricsItemsColumns = []
        this.form.indicatorItem = []
        this.form.orderItem = null
      } else {
        this.metricsItemsColumns = []
        this.form.indicatorItem = []
        this.form.orderItem = null
        this.getMetricsItems(this.form.indicator.id)
      }
      this.dialogIndicatorVisible = false
    },
    indicatorItemChange() {
      if(this.form.indicatorItem.length <= 0) {
        this.form.orderItem = null
      } else {
        if(this.form.orderItem == null) {
          this.form.orderItem = this.form.indicatorItem[0]
        } else {
          if(this.form.indicatorItem.indexOf(this.form.orderItem) < 0) {
            this.form.orderItem = this.form.indicatorItem[0]
          }
        }
      }
    },
    resourceChange(id, val) {
      console.log("🚀 ~ resourceChange ~ id, val:", id, val)
      if(id == null) {
        this.form.resourceClass = null
      } else {
        this.form.resourceClass = val.metaClass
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
    loadIndicator(indicator){
      console.log(indicator);
      this.metricsItemsColumns = indicator.items
    }
  },
};