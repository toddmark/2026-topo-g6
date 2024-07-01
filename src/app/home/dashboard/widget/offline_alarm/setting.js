import resourcePicker from "@/app/components/resource/picker/index.vue";
import AlarmInput from "@/app/components/alarm/input";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourcePicker,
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
        name: 'offline_alarm',
        label: "",
        showLabel: '1',
        frequency: -1,
        alarmLevel: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.map(option => parseInt(option.value)),
        duration: [2, 4, 6, 8, 12, 24],
        resourceId: null,
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        alarmLevel: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        duration: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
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
        this.form.duration = this.localData.config.duration
        this.form.resourceId = this.localData.config.resourceId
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
    },
  },
};
