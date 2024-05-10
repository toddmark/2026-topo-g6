import resourceMeta from '@/app/components/meta/resource/index.vue'
import AlarmInput from "@/app/components/alarm/input";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    AlarmInput,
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
        name: 'alarm_statistic',
        label: "",
        showLabel: '1',
        frequency: -1,
        alarmLevel: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.map(option => parseInt(option.value)),
        chartType: "bar",
        graphProps: [],
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        alarmLevel: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
    }
  },
  created() {
    this.getData()
  },
  computed: {
  },
  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    }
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
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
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
    }
  },
};
