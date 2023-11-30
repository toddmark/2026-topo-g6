import widgetService from '@/api/home/widget/widgetService.js';
import LineChart from './line/index.vue'
import BarChart from './bar/index.vue'
import Horizon_barChart from './horizon_bar/index.vue'
import PieChart from './pie/index.vue'
import TableChart from './table/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import metricsService from '@/api/monitor/metricsService.js';

export default {
  name: 'widgetDetail',
  components: {
    BarChart,
    LineChart,
    PieChart,
    Horizon_barChart,
    TableChart,
    resourceMeta,
    resourcePicker
  },
  props: {
    previewId: {
      type: Number
    }
  },
  data() {
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'topN',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceIds: '',
        indicator: '',
        indicatorId: null,
        indicatorItem: '',
        indicatorItemLabel: '',
        topN: 5,
        showType: '1',
        orderType: 'desc',
        graphProps: ['showUnit'],
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        indicatorItem: [
          { required: true, message: '请选择性能指标项', trigger: 'change' }
        ],
      },
      step: 1,
      newMetricsVisible: false,
      newMetricsForm: {
        indicator: '',
        indicatorId: null,
        indicatorItem: '',
        indicatorItemLabel: '',
      },
      newMetricsRules: {
        indicator: [
          { required: true, message: '请选择指标', trigger: 'change' }
        ],
        indicatorItem: [
          { required: true, message: '请选择指标项', trigger: 'change' }
        ],
      },
      resourceIdArr: [],
      indicatorOptions: [],
      metricsItemsColumns: [],
      orderTypeOptions: [{label: '升序', value: 'asc'}, {label: '降序', value: 'desc'}],
    }
  },
  created() {
    this.form.id = this.previewId
    this.getData()
  },
  computed: {
  },
  methods: {
    getData() {
      widgetService.queryWidgetById(this.form.id).then(res => {
        if(res.status == 200) {
          this.form.label = res.data? res.data.label: ''
        } else {
          this.$message.error(res.message);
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
    showChart() {
      this.step = 2
    },
    openIndicatorItemDialog() {
      if(this.form.resourceClass == null || this.form.resourceClass == '') {
        this.$message({
          message: '请选择资源类型',
          type: 'warning'
        });
        return
      }
      this.newMetricsVisible = true
      this.newMetricsForm = {
        indicator: '',
        indicatorId: null,
        indicatorItem: '',
        indicatorItemLabel: '',
      }
      this.indicatorOptions = []
      this.getIndicatorList()
    },
    getIndicatorList() {
      const config = {filters: [], pageNum: 1, pageSize: 10000}
      config['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorOptions = res.data.rows.map(r => ({
            value: r.name,
            label: r.label,
            id: r.id
          }))
          if(this.indicatorOptions != null && this.indicatorOptions.length > 0) {
            this.newMetricsForm.indicator = this.indicatorOptions[0].value
            this.newMetricsForm.indicatorId = this.indicatorOptions[0].id
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    indicatorChange(indicator) {
      this.metricsItemsColumns = []
      this.newMetricsForm.indicatorItem = ''
      this.newMetricsForm.indicatorItemLabel = ''
      const option = this.indicatorOptions.find(io => io.value === indicator)
      this.newMetricsForm.indicatorId = option.id
      this.getMetricsItems(this.newMetricsForm.indicatorId)
    },
    indicatorItemChange(indicatorItem) {
      const option = this.metricsItemsColumns.find(io => io.name === indicatorItem)
      this.newMetricsForm.indicatorItemLabel = option.label
    },
    getMetricsItems(indicatorId) {
      metricsService.getMetrics(indicatorId).then(res => {
        if(res.status == 200) {
          this.metricsItemsColumns = res.data.items.filter(item => item.isPerformance)
        } else {
          this.$message.error(res.message);
        }
      })
    },
    confirmNewMetrics() {
      this.$refs.newMetricsForm.validate((valid) => {
        if (valid) {
          this.form.indicator = this.newMetricsForm.indicator
          this.form.indicatorId = this.newMetricsForm.indicatorId
          this.form.indicatorItem = this.newMetricsForm.indicatorItem
          this.form.indicatorItemLabel = this.newMetricsForm.indicatorItemLabel
          this.newMetricsVisible = false
        } else {
          return false;
        }
      })
    },
    resourceClassChange() {
      this.form.resourceIds = ''
      this.form.indicator = ''
      this.form.indicatorId = null
      this.form.indicatorItem = ''
      this.form.indicatorItemLabel = ''
    },
    resourceIdArrChange(arr) {
      this.form.resourceIds = arr.join(',')
    },
  },
};