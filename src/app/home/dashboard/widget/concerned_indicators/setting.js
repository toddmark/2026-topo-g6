import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import indicatorSelect from "@/app/components/indicator/select/index.vue";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker,
    indicatorSelect,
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
        name: 'concerned_indicators',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceClass: '',
        resourceId: null,
        indicator: '',
        indicatorLabel: '',
        indicatorType: null,
        indicatorId: null,
        metricsItemsPage: [],
        indicatorItem: [],
        orderItem: null,
        orderType: 'asc',
        isPage: false,
        defaultPageSize: 10,
        layout: 2,
        uuid: null,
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
        indicatorItem: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      orderTypeOptions: [{label: '升序', value: 'asc'}, {label: '降序', value: 'desc'}],
      pageSizeOptions: [{label: '10条/页', value: 10 }, {label: '20条/页', value: 20 }, {label: '50条/页', value: 50 }, {label: '100条/页', value: 100 }],
      collectionIndicatorItemTableConfig: {
        selectMode: 'multi',
        dragRow: true,
        rowKey: 'name',
        columns:[
          { name: "name", label: "指标项标识", width: 80, sortable: false },
          { name: "label", label: "指标项名称", width: 100, sortable: false },
          { name: "alias", label: "别名", width:150, type:"input", sortable:false},
          { name: "filtrate", label: "筛选", width: 58, widthFixed:true, type: 'template', sortable: false },
          { name: "filterContent", label: "筛选内容", width: 150, type: 'template', sortable: false },
          { name: "unitConverter", label: "单位转换", width: 84, widthFixed:true, type: 'template', sortable: false },
          { name: "sortable", label: "排序", width: 58, widthFixed:true, type: 'template', sortable: false },
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      structIndicatorItemTableConfig: {
        selectMode: 'multi',
        dragRow: true,
        rowKey: 'name',
        columns:[
          { name: "name", label: "指标项标识", width: 80, sortable: false },
          { name: "label", label: "指标项名称", width: 100, sortable: false },
          { name: "alias", label: "别名", width:150, type:"input", sortable:false},
          { name: "unitConverter", label: "单位转换", width: 84, widthFixed:true, type: 'template', sortable: false },
          { name: "sortable", label: "排序", width: 58, widthFixed:true, type: 'template', sortable: false },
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
        this.form.indicatorLabel = this.localData.config.indicatorLabel
        this.form.indicatorType = this.localData.config.indicatorType
        this.form.indicatorId = this.localData.config.indicatorId
        this.form.metricsItemsPage = this.localData.config.metricsItemsPage
        this.form.indicatorItem = this.localData.config.indicatorItem
        this.form.orderItem = this.localData.config.orderItem
        this.form.orderType = this.localData.config.orderType
        this.form.isPage = this.localData.config.isPage
        this.form.defaultPageSize = this.localData.config.defaultPageSize
        this.form.layout = this.localData.config.layout
        this.form.uuid = this.localData.config.uuid
        if(this.form.uuid == null) {
          this.form.uuid = this.randomName(12)
        }
        this.$nextTick(() => {
          this.form.metricsItemsPage.forEach(item => {
            if(typeof item.filtrate === "undefined") {
              this.$set(item, 'filtrate', false)
            }
            if(typeof item.filterContent === "undefined") {
              this.$set(item, 'filterContent', [])
            }
            if(typeof item.filterContentOptions === "undefined") {
              this.$set(item, 'filterContentOptions', [])
            }
            if(typeof item.unitConverter === "undefined") {
              this.$set(item, 'unitConverter', false)
            }
            if(typeof item.sortable === "undefined") {
              this.$set(item, 'sortable', true)
            }
            if(this.form.indicatorItem.includes(item.name)) {
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            } else {
              this.$refs.indicatorItemTable.toggleRowSelection(item, false)
            }
          })
        })
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        if(this.form.uuid == null) {
          this.form.uuid = this.randomName(12)
        }
      }
    },
    resourceClassChange() {
      this.form.indicator = ''
      this.form.indicatorLabel = ''
      this.form.indicatorType = null
      this.form.indicatorId = null
      this.form.metricsItemsPage = []
      this.form.indicatorItem = []
      this.form.orderItem = null
    },
    resourceChange(id, val) {
      if(id == null) {
        this.form.resourceClass = null
        this.form.indicator = ''
        this.form.indicatorLabel = ''
        this.form.indicatorType = null
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItem = []
        this.form.orderItem = null
      } else if(id == -1) {
        this.form.resourceClass = null
        this.form.indicator = ''
        this.form.indicatorLabel = ''
        this.form.indicatorType = null
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItem = []
        this.form.orderItem = null
      } else {
        this.form.resourceClass = val.metaClass
        this.form.indicator = ''
        this.form.indicatorLabel = ''
        this.form.indicatorType = null
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItem = []
        this.form.orderItem = null
      }
    },
    loadIndicator(indicator, first){
      if(indicator != null) {
        if(this.form.indicator == indicator.name && first) { // 初始加载，指标没变
          this.$nextTick(() => {
            this.form.metricsItemsPage.forEach(item => {
              if(this.form.indicatorItem.includes(item.name)) {
                this.$refs.indicatorItemTable.toggleRowSelection(item, true)
              } else {
                this.$refs.indicatorItemTable.toggleRowSelection(item, false)
              }
            })
          })
        } else if(this.form.indicator != indicator.name) {
          this.form.indicator = indicator.name
          this.form.indicatorLabel = indicator.label
          this.form.indicatorType = indicator.type
          this.form.indicatorId = indicator.id
          this.form.metricsItemsPage = indicator.items.map(item => {
            this.$set(item, 'filtrate', false)
            this.$set(item, 'filterContent', [])
            this.$set(item, 'filterContentOptions', [])
            this.$set(item, 'unitConverter', false)
            this.$set(item, 'sortable', true)
            return item
          })
          this.form.indicatorItem = this.form.metricsItemsPage.map(item => item.name)
          this.$nextTick(() => {
            this.form.metricsItemsPage.forEach(item => {
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            })
          })
        }
      } else {
          this.form.indicator = ''
          this.form.indicatorLabel = ''
          this.form.indicatorType = null
          this.form.indicatorId = null
          this.form.metricsItemsPage = []
          this.form.indicatorItem = []
          this.form.orderItem = null
      }
    },
    indicatorItemSelectChange(selection) {
      this.form.indicatorItem = selection.map(sel => sel.name)
    },
    rankChange() {
      const originIndexs = JSON.parse(JSON.stringify(this.form.indicatorItem))
      this.form.indicatorItem = this.form.metricsItemsPage.filter(m => originIndexs.includes(m.name)).map(item => item.name)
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
    changeFilterContentOptions(param, row) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = row.filterContentOptions.findIndex(po => po.value == p)
          if(index < 0) {
            row.filterContentOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
    filtrateChange(row, value) {
      if(value) { // 指标项筛选只能勾选一项
        this.form.metricsItemsPage.forEach(item => {
          if(item.name !== row.name) {
            item.filtrate = false
            item.filterContent = []
            item.filterContentOptions = []
          }
        })
      }
    }
  },
};
