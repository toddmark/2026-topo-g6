import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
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
    const checkTimeRange = (rule, value, callback) => {
      if (value === null || value === '') {
        callback(new Error('请选择时间范围'));
      } else if (value === 'few') {
        if(this.form.fewHours == null || this.form.fewHours == '' || this.form.fewHours <= 0) {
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
      localData: JSON.parse(JSON.stringify(this.data)),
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
        ],
        dateTimeRange: [
          { required: true, message: '请选择自定义时间段', trigger: 'change' }
        ],
      },
      timeRangeOptions: [
        { value: '1', label: '近24小时'},
        { value: '3', label: '近3天'},
        { value: '7', label: '近7天'},
        { value: '30', label: '近30天'},
        { value: 'custom', label: '自定义'},
        { value: 'few', label: '最近'},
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
        this.form.alarmLevel = this.localData.config.alarmLevel
        this.form.chartType = this.localData.config.chartType
        this.form.graphProps = this.localData.config.graphProps? this.localData.config.graphProps: []
        this.form.timeRange = this.localData.config.timeRange
        this.form.fewHours = this.localData.config.fewHours
        this.form.dateTimeRange = this.localData.config.dateTimeRange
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