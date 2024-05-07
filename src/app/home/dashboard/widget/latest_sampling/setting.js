import resourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import resourcePicker from "@/app/components/resource/picker/index.vue";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker,
    Setting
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
        frequency: -1,
        resourceClass: '',
        resourceId: null,
        indicator: [],
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        indicator: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      // dialogIndicatorVisible: false,
      // tableConfig: {
      //   selectMode: 'multi',
      //   refresh: {
      //     topics: "monitor_indicator"
      //   },
      //   columns:[
      //     { name: "name", label: "指标标识", width:100},
      //     { name: "label", label: "指标名称", width:120, type:"template" }, 
      //     { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", search: false, width:80}, 
      //     { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80}, 
      //     { name: "description", label: "描述", width:150, sortable:false }, 
      //     { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
      //     { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
      //   ],
      //   sort: { column: 'updatedTime',order: 'desc'},
      // },
      // page: [],
      indicatorOptions: [],
      cities: ['上海', '北京', '广州', '深圳']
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
        this.form.indicator = this.localData.config.indicator != null? this.localData.config.indicator: []
        if(this.form.resourceClass != null && this.form.resourceClass != '') {
          this.getMetricsList()
        }
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    resourceChange(id, val) {
      if(id == null) {
        this.form.resourceClass = null
        this.form.indicator = []
      } else if(id == -1) {
        this.form.resourceClass = null
        this.form.indicator = []
      } else {
        this.form.resourceClass = val.metaClass
        this.form.indicator = []
        // this.form.indicator = []
        if(this.form.resourceClass != null && this.form.resourceClass != '') {
          this.getMetricsList()
        }
      }
    },
    resourceClassChange() {
      // this.form.resourceId = null
      this.form.indicator = []
      this.indicatorOptions = []
      if(this.form.resourceClass != null && this.form.resourceClass != '') {
        this.getMetricsList()
      }
    },
    getMetricsList() {
      const config = {filters: [], pageNum: 1, pageSize: 10000}
      config['selectClass'] = this.form.resourceClass
      this.indicatorOptions = []
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          // this.page = res.data.rows
          this.indicatorOptions = res.data.rows.map(r => ({
            value: r.name,
            label: '[' + r.name + '][' + r.label + ']',
          }))
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    // closeIndicator(item) {
    //   const index = this.form.indicator.findIndex(i => i.name === item.name)
    //   index >= 0 && this.form.indicator.splice(index, 1)
    // },
    // confirmIndicator() {
    //   let selection = this.$refs.indicatorTable.getSelection();
    //   if(!selection || selection.length == 0) {
    //     this.$message({
    //       message: '请选择指标',
    //       type: 'warning'
    //     });
    //     return
    //   }
    //   this.form.indicator = selection
    //   this.dialogIndicatorVisible = false
    // },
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