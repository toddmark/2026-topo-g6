import widgetService from '@/api/home/widget/widgetService.js';
import LineChart from './line/index.vue'
import ResourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetDetail',
  components: {
    LineChart,
    ResourceMeta,
  },
  props: {
    previewId: {
      type: Number
    }
  },
  data() {
    const checkTimeRange = (rule, value, callback) => {
      if (value === null || value === '') {
        callback(new Error('请选择时间范围'));
      } else if (value === 'few') {
        if(this.form.fewHours == null || this.form.fewHours == '' || this.form.fewHours <= 0) {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else if (value === 'custom') {
        if(this.form.dateTimeRange == null || this.form.dateTimeRange == '') {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'alarm_trend',
        label: "",
        showLabel: '1',
        frequency: 300,
        alarmLevel: ['1', '2', '3', '4', '5'],
        chartType: "bar",
        graphProps: ['showUnit', 'showLegend', 'showTag'],
        timeRange: '1',
        fewHours: 1,
        dateTimeRange: null,
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        alarmLevel: [
          { required: true, message: '请选择告警等级', trigger: 'change' }
        ],
        timeRange: [
          { required: true, validator: checkTimeRange, trigger: 'change' }
        ]
      },
      activeNames: ['1', '2'],
      step: 1,
      timeRangeOptions: [
        { value: '1', label: '近24小时'},
        { value: '3', label: '近3天'},
        { value: '7', label: '近7天'},
        { value: '30', label: '近30天'},
        { value: 'custom', label: '自定义时间段'},
        { value: 'few', label: '小时计算器'},
      ],
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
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
    timeRangeChange(val) {
      if(val === 'custom') {
        this.form.dateTimeRange = null
      } else if(val === 'few') {
        this.form.fewHours = 1
      }
    },
  },
};