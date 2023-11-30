import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import resourcePicker from "@/app/components/resource/picker/index.vue";

export default {
  name: 'widgetDialog',
  components: {
    resourceMeta,
    resourcePicker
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
        name: 'latest_sampling',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
        indicator: null,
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
      },
      dialogIndicatorVisible: false,
      tableConfig: {
        selectMode: 'multi',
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
      },
      page: [],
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
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resourceClass = this.localData.config.resourceClass
        this.form.resourceId = this.localData.config.resourceId
        this.form.indicator = this.localData.config.indicator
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
      this.form.resourceId = null
      this.form.indicator = null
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
    closeIndicator(item) {
      const index = this.form.indicator.findIndex(i => i.name === item.name)
      index >= 0 && this.form.indicator.splice(index, 1)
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
  },
};