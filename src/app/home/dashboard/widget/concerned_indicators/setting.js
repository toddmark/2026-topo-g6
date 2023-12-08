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
        indicator: '',
        indicatorId: null,
        metricsItemsPage: [],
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
      }
    }
  },
  created() {
    this.getData()
  },
  computed: {
    orderItemOptions() {
      const metricsItemsColumnsOjb = {}
      this.form.metricsItemsPage.forEach(item => {
        metricsItemsColumnsOjb[item.name] = item.label
      })
      if(this.form.orderItem == null && this.form.indicatorItem && this.form.indicatorItem.length > 0) {
        this.form.orderItem = this.form.indicatorItem[0]
      } else if(this.form.orderItem != null && this.form.indicatorItem && this.form.indicatorItem.length > 0 && !this.form.indicatorItem.includes(this.form.orderItem)) {
        this.form.orderItem = this.form.indicatorItem[0]
      } else if(this.form.indicatorItem == null || this.form.indicatorItem.length == 0) {
        this.form.orderItem = null
      }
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
        this.form.indicatorId = this.localData.config.indicatorId
        this.form.metricsItemsPage = this.localData.config.metricsItemsPage
        this.form.indicatorItem = this.localData.config.indicatorItem
        this.form.orderItem = this.localData.config.orderItem
        this.form.orderType = this.localData.config.orderType
        this.form.isPage = this.localData.config.isPage
        this.form.defaultPageSize = this.localData.config.defaultPageSize
        this.$nextTick(() => {
          this.form.metricsItemsPage.forEach(item => {
            if(this.form.indicatorItem.includes(item.name)) {
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            } else {
              this.$refs.indicatorItemTable.toggleRowSelection(item, false)
            }
          })
        })
        // if(this.form.indicator != null) {
        //   this.getMetricsItems(this.form.indicator.id)
        // }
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
      this.form.indicator = ''
      this.form.indicatorId = null
      this.form.metricsItemsPage = []
      this.form.indicatorItem = []
      this.form.orderItem = null
    },
    rankChange() {
      const originIndexs = JSON.parse(JSON.stringify(this.form.indicatorItem))
      this.form.indicatorItem = this.form.metricsItemsPage.filter(m => originIndexs.includes(m.name)).map(item => item.name)
    },
    // getMetricsItems(indicatorId) {
    //   return metricsService.getMetrics(indicatorId).then(res => {
    //     if(res.status == 200) {
    //       // this.metricsItemsPage = res.data.items.map(item => ({
    //       //   label: item.label,
    //       //   value: item.name
    //       // }))
    //       this.metricsItemsPage = res.data.items
    //     } else {
    //       this.$message.error(res.message);
    //     }
    //   })
    // },
    // closeIndicator(item) {
    //   this.form.indicator = ''
    //   this.form.indicatorId = null
    //   this.metricsItemsPage = []
    //   this.form.indicatorItem = []
    //   this.form.orderItem = null
    // },
    // indicatorItemChange() {
    //   if(this.form.indicatorItem.length <= 0) {
    //     this.form.orderItem = null
    //   } else {
    //     if(this.form.orderItem == null) {
    //       this.form.orderItem = this.form.indicatorItem[0]
    //     } else {
    //       if(this.form.indicatorItem.indexOf(this.form.orderItem) < 0) {
    //         this.form.orderItem = this.form.indicatorItem[0]
    //       }
    //     }
    //   }
    // },
    resourceChange(id, val) {
      console.log("🚀 ~ resourceChange ~ id, val:", id, val)
      if(id == null) {
        this.form.resourceClass = null
        this.form.indicator = ''
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItem = []
        this.form.orderItem = null
      } else {
        this.form.resourceClass = val.metaClass
        // this.form.indicator = ''
        // this.form.indicatorId = null
        // this.form.metricsItemsPage = []
        // this.form.indicatorItem = []
        // this.form.orderItem = null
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
      console.log('loadIndicator');
      if(indicator != null) {
        if(this.form.indicatorId == indicator.id) { // 指标没变
          const metricsItemsPageCopy = JSON.parse(JSON.stringify(this.form.metricsItemsPage ))
          this.form.metricsItemsPage = indicator.items
          this.$nextTick(() => {
            this.form.metricsItemsPage.forEach(item => {
              const findItem = metricsItemsPageCopy.find(m => m.name == item.name)
              if(findItem) {
                item.alias = findItem.alias
              } else {
                item.alias = item.label
              }
              if(this.form.indicatorItem.includes(item.name)) {
                this.$refs.indicatorItemTable.toggleRowSelection(item, true)
              } else {
                this.$refs.indicatorItemTable.toggleRowSelection(item, false)
              }
            })
          })
        } else {
          this.form.indicatorId = indicator.id
          this.form.metricsItemsPage = indicator.items
          this.form.indicatorItem = this.form.metricsItemsPage.map(item => item.name)
          this.$nextTick(() => {
            this.form.metricsItemsPage.forEach(item => {
              item.alias = item.label
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            })
          })
        }
      } else {
          this.form.indicator = ''
          this.form.indicatorId = null
          this.form.metricsItemsPage = []
          this.form.indicatorItem = []
          this.form.orderItem = null
      }
    },
    indicatorItemSelectChange(selection) {
      console.log('indicatorItemSelectChange selection:', selection);
      this.form.indicatorItem = selection.map(sel => sel.name)
    }
  },
};