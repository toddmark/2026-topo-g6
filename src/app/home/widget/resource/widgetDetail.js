import widgetService from '@/api/home/widget/widgetService.js';
import BarChart from './bar/index.vue'
import LineChart from './line/index.vue'
import PieChart from './pie/index.vue'
import ResourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetDetail',
  components: {
    BarChart,
    LineChart,
    PieChart,
    ResourceMeta,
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
        name: 'resource',
        label: "",
        showLabel: '1',
        frequency: 300,
        resource: "",
        chartType: "bar",
        graphProps: ['showUnit'],
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resource: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ]
      },
      activeNames: ['1', '2'],
      step: 1,
      // chartTypeOptions: [
      //   { value: 'bar', label: '柱状图'},
      //   { value: 'pie', label: '饼状图'},
      //   { value: 'line', label: '折线图'},
      // ]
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
    showChart() {
      this.step = 2
    },
  },
};