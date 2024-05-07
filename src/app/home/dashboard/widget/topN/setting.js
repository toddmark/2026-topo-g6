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
        name: 'topN',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceClass: '',
        resourceIds: null,
        indicator: '',
        indicatorId: null,
        metricsItemsPage: [],
        indicatorItemArr: [],
        indicatorItem: '',
        alias: '',
        topN: 5,
        showType: '1',
        orderItem: null,
        orderType: 'desc',
        showTableType: 'progress',
        graphProps: ['showUnit', 'showTag']
      },
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        resourceClass: [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        indicator: [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        indicatorItemArr: [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        indicatorItem: [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
      },
      tableConfig: {
        selectMode: 'single',
        columns: [
          {name: "name", label: "指标标识", width: 100},
          {name: "label", label: "指标名称", width: 120, type: "template"},
          {name: "type", label: "指标分类", type: "enum", enum: "monitor_indicator_type", search: false, width: 80},
          {name: "resourceClass", label: "来源", type: 'meta', search: false, width: 80},
          {name: "description", label: "描述", width: 150, sortable: false},
          {name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true},
          {name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true}
        ],
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
      orderTypeOptions: [{label: '升序', value: 'asc'}, {label: '降序', value: 'desc'}],
      indicatorItemTableConfig: {
        selectMode: 'multi',
        dragRow: true,
        rowKey: 'name',
        columns: [
          {name: "name", label: "指标项标识", width: 100, sortable: false},
          {name: "label", label: "指标项名称", width: 100, sortable: false},
          {name: "alias", label: "别名", width: 150, type: "input", sortable: false},
        ],
        sort: {column: 'updatedTime', order: 'desc'},
      },
      resourceIdArr: [],
      indicatorItemOptions: [],
    }
  },
  created() {
    this.getData()
  },
  computed: {
    orderItemOptions() {
      const metricsItemsColumnsObj = {}
      this.form.metricsItemsPage.forEach(item => {
        metricsItemsColumnsObj[item.name] = item.label
      })
      if (this.form.orderItem == null && this.form.indicatorItemArr && this.form.indicatorItemArr.length > 0) {
        this.form.orderItem = this.form.indicatorItemArr[0]
      } else if (this.form.orderItem != null && this.form.indicatorItemArr && this.form.indicatorItemArr.length > 0 && !this.form.indicatorItemArr.includes(this.form.orderItem)) {
        this.form.orderItem = this.form.indicatorItemArr[0]
      } else if (this.form.indicatorItemArr == null || this.form.indicatorItemArr.length == 0) {
        this.form.orderItem = null
      }
      return this.form.indicatorItemArr && this.form.indicatorItemArr.length > 0 ? this.form.indicatorItemArr.map(v => {
        const label = metricsItemsColumnsObj[v]
        return {
          label: label,
          value: v
        }
      }) : []
    },
    orderItemUnit() {
      if (this.form.orderItem == null || this.form.orderItem == '') {
        return false
      } else {
        const metricsItem = this.form.metricsItemsPage.find(item => item.name == this.form.orderItem)
        if (metricsItem != null) {
          return metricsItem.unit == '%'
        } else {
          return false
        }
      }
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
      if (this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resourceClass = this.localData.config.resourceClass
        this.form.resourceIds = this.localData.config.resourceIds
        this.form.indicator = this.localData.config.indicator
        this.form.indicatorId = this.localData.config.indicatorId
        this.form.metricsItemsPage = this.localData.config.metricsItemsPage
        this.form.indicatorItemArr = this.localData.config.indicatorItemArr
        this.form.indicatorItem = this.localData.config.indicatorItem
        this.form.alias = this.localData.config.alias
        this.form.orderItem = this.localData.config.orderItem
        this.form.orderType = this.localData.config.orderType
        this.form.topN = this.localData.config.topN
        this.form.showType = this.localData.config.showType
        this.form.showTableType = this.localData.config.showTableType
        this.form.graphProps = this.localData.config.graphProps || []
        this.resourceIdArr = this.form.resourceIds != null && this.form.resourceIds != '' ? this.form.resourceIds.split(',') : []
        this.$nextTick(() => {
          this.form.showType == '1' && this.form.metricsItemsPage.forEach(item => {
            if (this.form.indicatorItemArr.includes(item.name)) {
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            } else {
              this.$refs.indicatorItemTable.toggleRowSelection(item, false)
            }
          })
        })
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    resourceClassChange() {
      this.resourceIdArr = []
      this.form.resourceIds = null
      this.form.indicator = ''
      this.form.indicatorId = null
      this.form.metricsItemsPage = []
      this.form.indicatorItemArr = []
      this.form.indicatorItem = ''
      this.form.alias = ''
      this.form.orderItem = null
    },
    resourceChange(id, val) {
      this.form.resourceIds = val != null && val.length > 0 ? val.map(v => v.id).join(',') : null
      if (id == null) {
        this.form.indicator = ''
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItemArr = []
        this.form.indicatorItem = ''
        this.form.alias = ''
        this.form.orderItem = null
      } else {
        // this.form.indicator = ''
        // this.form.indicatorId = null
        // this.form.metricsItemsPage = []
        // this.form.indicatorItem = []
        // this.form.orderItem = null
      }
    },
    loadIndicator(indicator, first) {
      if (indicator != null) {
        if (this.form.indicatorId == indicator.id && first) { // 初始加载，指标没变
          this.indicatorItemOptions = indicator.items.map(i => ({
            label: i.label,
            value: i.name
          }))
          this.$nextTick(() => {
            this.form.showType == '1' && this.form.metricsItemsPage.forEach(item => {
              if (this.form.indicatorItemArr.includes(item.name)) {
                this.$refs.indicatorItemTable.toggleRowSelection(item, true)
              } else {
                this.$refs.indicatorItemTable.toggleRowSelection(item, false)
              }
            })
          })
        } else if (this.form.indicatorId != indicator.id) {
          this.form.indicatorId = indicator.id
          this.form.metricsItemsPage = indicator.items
          this.form.indicatorItemArr = this.form.metricsItemsPage.map(item => item.name)
          this.form.indicatorItem = ''
          this.form.alias = ''
          this.indicatorItemOptions = indicator.items.map(i => ({
            label: i.label,
            value: i.name
          }))
          this.$nextTick(() => {
            this.form.showType == '1' && this.form.metricsItemsPage.forEach(item => {
              this.$set(item, 'alias', item.label)
              this.$refs.indicatorItemTable.toggleRowSelection(item, true)
            })
          })
        }
      } else {
        this.form.indicator = ''
        this.form.indicatorId = null
        this.form.metricsItemsPage = []
        this.form.indicatorItemArr = []
        this.form.indicatorItem = ''
        this.form.alias = ''
        this.form.orderItem = null
        this.indicatorItemOptions = []
      }
    },
    indicatorItemSelectChange(selection) {
      this.form.indicatorItemArr = selection.map(sel => sel.name)
    },
    indicatorItemChange() {
      this.form.alias = ''
    },
    rankChange() {
      const originIndexs = JSON.parse(JSON.stringify(this.form.indicatorItemArr))
      this.form.indicatorItemArr = this.form.metricsItemsPage.filter(m => originIndexs.includes(m.name)).map(item => item.name)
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
    filterItems(item) {
      return item.isPerformance && !['string', 'enum', 'timetick'].includes(item.dataType);
    },
    showTypeChange() {
      this.form.indicatorItemArr = []
      this.form.indicatorItem = ''
      this.form.alias = ''
      this.form.orderItem = null
      if(this.form.showType == '1') {
        this.form.indicatorItemArr = this.form.metricsItemsPage.map(item => item.name)
        this.form.indicatorItem = ''
        this.$nextTick(() => {
          this.form.metricsItemsPage.forEach(item => {
            this.$refs.indicatorItemTable.toggleRowSelection(item, true)
          })
        })
      }
    }
  },
};
