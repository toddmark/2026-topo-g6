import metricsService from '@/api/monitor/metricsService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import IndicatorItemCascader from '@/app/components/indicator/cascader/index.vue'
import Setting from "@/app/home/components/setting/index.vue"
import { getArray } from "@/utils/index";

export default {
  name: 'widgetSetting',
  components: {
    IndicatorItemCascader,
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
    const checkShowItems = (rule, value, callback) => {
      if (value === null || Object.keys(value).length == 0) {
        callback(new Error('请选择性能指标项'));
      } else {
        callback();
      }
    }
    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "PhysicalLink",
      form: {
        id: 0,
        name: 'link_topN',
        label: "",
        showLabel: '1',
        frequency: -1,
        linkIds: null,
        linkLabels: null,
        showItems: null,
        showItemsArray: [],
        selIndicatorItemsPage: [],
        topN: 5,
        showType: '1',
        orderItem: null,
        orderType: 'desc',
        graphProps: ['showUnit', 'showTag']
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        showItems: [
          { required: true, validator: checkShowItems, trigger: 'change' }
        ],
        orderItem: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      newMetricsVisible: false,
      newMetricsForm: {
        indicatorLabel: '',
        indicatorId: null,
      },
      indicatorItemsTableConfig: {
        selectMode: 'multi',
        columns: [
          { name: "indicatorLabel", label: "指标", width: 120, sortable: false },
          { name: "name", label: "指标项标识", width: 100, sortable: false },
          { name: "label", label: "指标项名称", width: 120, sortable: false },
        ],
      },
      indicatorItemsPage: [],
      indicatorOptions: [],
      orderItemOptions: [],
      orderTypeOptions: [{label: '升序', value: 'asc'}, {label: '降序', value: 'desc'}],
      formName: "",
      linkTableVisible: false,
      linkPage: [],
      linkTableConfig: null,
      linkTableLoaded: false,
      indicatorItemsTableSelectedCount: 0,
      selIndicatorItemsTableSelectedCount: 0,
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
    'form.showItemsArray'(val) {
      this.orderItemOptions = []
      val.forEach(v => {
        this.orderItemOptions.push({
          label: v.label,
          value: v.indicatorName + '#' + v.name
        })
      })
      if(this.orderItemOptions.length > 0 && this.orderItemOptions.findIndex(o => o.value == this.form.orderItem) < 0) {
        this.form.orderItem = this.orderItemOptions[0].value
      } else if(this.orderItemOptions.length == 0) {
        this.form.orderItem = null
      }
    },
  },
  computed: {
    unSelectedIndicatorItemsPage() {
      return this.indicatorItemsPage.filter(item => {
        console.log('item',item.dict);
        if (["link_status"].includes(item.dict)) {
          return false;
        }
        if(!this.form.selIndicatorItemsPage || this.form.selIndicatorItemsPage.length == 0) {
          return true
        } else {
          return this.form.selIndicatorItemsPage.findIndex(selItem => selItem.id == item.id) < 0
        }
      })
    }
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.linkIds = this.localData.config.linkIds
        this.form.linkLabels = this.localData.config.linkLabels
        this.form.showItems = this.localData.config.showItems
        this.form.showItemsArray = this.localData.config.showItemsArray
        this.form.showType = this.localData.config.showType
        this.form.selIndicatorItemsPage = this.localData.config.selIndicatorItemsPage
        this.form.orderItem = this.localData.config.orderItem
        this.form.topN = this.localData.config.topN
        this.form.orderType = this.localData.config.orderType
        this.form.graphProps = this.localData.config.graphProps || []
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    openIndicatorItemDialog() {
      this.newMetricsVisible = true
      this.newMetricsForm = {
        indicatorLabel: '',
        indicatorId: null,
      }
      this.indicatorOptions = []
      this.getIndicatorList()
      this.$nextTick(() => {
        if(document.querySelector('.left-table')) {
          const tableHeight = document.querySelector('.left-table').offsetHeight
          this.indicatorItemsTableConfig.tableHeight = tableHeight
        }
      })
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
    getIndicatorList() {
      const config = {filters: [], pageNum: 1, pageSize: 10000}
      config['selectClass'] = this.root
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorOptions = res.data.rows.filter(row => row.name != 'ip_status' && row.name != 'dev_status').map(r => ({
            value: r.id,
            label: r.label,
          }))
          if(this.indicatorOptions != null && this.indicatorOptions.length > 0) {
            this.newMetricsForm.indicatorLabel = this.indicatorOptions[0].label
            this.newMetricsForm.indicatorId = this.indicatorOptions[0].value
            this.indicatorChange(this.newMetricsForm.indicatorId)
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    indicatorChange(indicatorId) {
      this.getMetricsItems(indicatorId)
    },
    getMetricsItems(indicatorId) {
      metricsService.getMetrics(indicatorId).then(res => {
        if(res.status == 200) {
          const metricsItemsColumns = res.data.items.filter(item => item.isPerformance)
          this.indicatorItemsPage = metricsItemsColumns && metricsItemsColumns.length > 0? metricsItemsColumns.map(item => ({
            indicatorId: res.data.id,
            indicatorName: res.data.name,
            indicatorLabel: res.data.label,
            id: item.id,
            name: item.name,
            label: item.label,
            dict: item.dict,
            unit: item.unit
          })): []
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addResource() {
      let selection = this.$refs.indicatorItemsTable.getSelection()
      if(selection.length == 0) {
        return
      }
      selection = selection.filter(sel => this.form.selIndicatorItemsPage.findIndex(item => item.id === sel.id) < 0)
      selection.forEach(item => {
        this.form.selIndicatorItemsPage.push(item)
      })
    },
    removeResource() {
      let selection = this.$refs.selIndicatorItemsTable.getSelection()
      if(!selection || selection.length == 0) {
        this.$message({
          message: '请选择指标项',
          type: 'warning'
        });
        return
      }
      selection.forEach(sel => {
        const index = this.form.selIndicatorItemsPage.findIndex(item => item.id === sel.id)
        index >= 0 && this.form.selIndicatorItemsPage.splice(index, 1)
      })
    },
    indicatorItemsTableSelectionChange() {
      this.indicatorItemsTableSelectedCount = this.$refs.indicatorItemsTable.getSelection().length
    },
    selIndicatorItemsTableSelectionChange() {
      this.selIndicatorItemsTableSelectedCount = this.$refs.selIndicatorItemsTable.getSelection().length
    },
    confirmNewMetrics() {
      if(!this.form.selIndicatorItemsPage || this.form.selIndicatorItemsPage.length == 0) {
        this.$message({
          message: '请选择指标项',
          type: 'warning'
        });
        return
      }
      const itemObj = {}
      this.form.selIndicatorItemsPage.forEach(item => {
        if(!itemObj[item.indicatorName]) {
          itemObj[item.indicatorName] = []
        }
        if(itemObj[item.indicatorName].findIndex(io => io.name == item.name) < 0) {
          itemObj[item.indicatorName].push(item)
        }
      })
      this.form.showItems = {}
      this.form.showItemsArray = []
      for(let [indicatorName, indicatorItems] of Object.entries(itemObj)) {
        this.form.showItems[indicatorName] = indicatorItems.map(e => e.name).join(',')
        this.form.showItemsArray.push(...indicatorItems)
      }
      this.newMetricsVisible = false
    },
    openLinkTableDialog() {
      this.linkTableVisible = true
      this.formName = this.__getMetaForm(this.root, "RESOURCE", "config");
      this.linkTableLoaded = false;
      formService.get(this.formName).then(res => {
        if (res.status == 200) {
          let tableConfig = this.__parseTableConfig(res.data.tableConfig, null);
          this.linkTableConfig = tableConfig;
          this.linkTableConfig.selectable = (row, index) => {
            if((this.form.linkIds+ ',').includes(row.id + ',') ) {
              return false
            }
            return true
          }
          this.linkTableLoaded = true;
        }
      }).catch(err => {
        this.$errorTip(err);
      })
    },
    loadLinkPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      const linkLabels = getArray(this.form.linkLabels);
      const linkIds = linkLabels.map((item) => item.id);
      const filters = [
        this.__newFilter({
          column: "id",
          comparison: "N_I",
          params: linkIds,
        }),
      ];
      model.filters = this.__andFilters(model.filters, filters);

      formDataService.page(this.formName, model, this.root).then(res => {
        if (res.status == 200) {
          this.linkPage = res.data.rows;
          this.linkTableConfig.total = res.data.total;
          const selectRows = this.linkPage.filter(item => (this.form.linkIds + ',').includes(item.id + ',') )
          if(selectRows && selectRows.length > 0) {
            this.$nextTick(() => {
              selectRows.forEach(row => {
                this.$refs.linkTable.toggleRowSelection(row, true)
              })
            })
          }
        } else {
          // this.$message.error("数据读取失败:" + res.message);
          this.$errorTip("数据读取失败:" + res.message);
        }
      }).catch(err => {
        // this.$message.error("数据读取失败:" + err);
        this.$errorTip("数据读取失败:" + err);
      });
    },
    confirmLink() {
      let selection = this.$refs.linkTable.getSelection()
      if(!selection || selection.length == 0) {
        this.$message({
          message: '请选择链路',
          type: 'warning'
        });
        return
      }

      const oldLinkLabels = getArray(this.form.linkLabels);
      const newLinkLabels = selection.map((item) => ({
        id: item.id,
        label: item.label,
      }));
      this.form.linkLabels = [...oldLinkLabels, ...newLinkLabels];
      this.form.linkIds = this.form.linkLabels.map((item) => item.id).join(",");

      this.linkTableVisible = false
    },
    closeLinkIds(param) {
      let linkIds = this.form.linkIds.split(',')
      let index = linkIds.indexOf(param.id + '')
      if(index >= 0) {
        linkIds.splice(index, 1)
      }
      if(linkIds && linkIds.length > 0) {
        this.form.linkIds = linkIds.join(',')
      } else {
        this.form.linkIds = null
      }
      index =  this.form.linkLabels.findIndex(l => l.id == param.id)
      if(index >= 0) {
        this.form.linkLabels.splice(index, 1)
      }
    },
    closeShowItems(param) {
      for(let [indicatorName, itemNames] of Object.entries(this.form.showItems)) {
        if(indicatorName == param.indicatorName) {
          const nameArr = itemNames.split(',')
          const index = nameArr.findIndex(name => name == param.name)
          if(index >= 0) {
            nameArr.splice(index, 1)
            if(nameArr.length == 0) {
              Reflect.deleteProperty(this.form.showItems, indicatorName)
            } else {
              this.form.showItems[indicatorName] = nameArr.join(',')
            }
          }
          break
        }
      }
      let index = this.form.showItemsArray.findIndex(item => item.id == param.id)
      if(index >= 0) {
        this.form.showItemsArray.splice(index, 1)
      }
      index = this.form.selIndicatorItemsPage.findIndex(item => item.id == param.id)
      if(index >= 0) {
        this.form.selIndicatorItemsPage.splice(index, 1)
      }
    },
    showTypeChange() {
      // this.form.showItems = null
      // this.form.showItemsArray = []
      // this.form.showItemsStr = ''
      // this.form.selIndicatorItemsPage = []
      // this.indicatorItemsPage = []
      // this.form.orderItem = null
      // this.orderItemOptions = []
    }
  },
};
