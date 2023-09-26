import widgetService from '@/api/home/widget/widgetService.js';
import ResourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import ResourceSelect from "@/app/components/resource/select/index.vue";

export default {
  name: 'widgetDialog',
  components: {
    ResourceMeta,
    ResourceSelect
  },
  props: {
    data: {
      type: Object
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
    this.getData()
  },
  watch: {
    data(val) {
      this.getData()
    },
  },
  methods: {
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.alarmLevel = this.data.config.alarmLevel
        this.form.chartType = this.data.config.chartType
        this.form.graphProps = this.data.config.graphProps? this.data.config.graphProps: []
        this.form.timeRange = this.data.config.timeRange
        this.form.fewHours = this.data.config.fewHours
        this.form.dateTimeRange = this.data.config.dateTimeRange
      } else {
        this.form.id = this.data.config.id
        widgetService.queryWidgetById(this.data.config.id).then(res => {
          if(res.status == 200) {
            this.form.label = res.data? res.data.label: ''
          } else {
            this.$message.error(res.message);
          }
        })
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
    timeRangeChange(val) {
      if(val === 'custom') {
        this.form.dateTimeRange = null
      } else if(val === 'few') {
        this.form.fewHours = 1
      }
    },

  },
};