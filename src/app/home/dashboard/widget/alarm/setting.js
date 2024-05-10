import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import AlarmInput from "@/app/components/alarm/input";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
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
        name: 'alarm',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceClass: null,
        resourceId: null,
        alarmLevel: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.map(option => parseInt(option.value)),
        alarmType: this.$store.getters.dictionaryInfo['monitor_detector_type'].options.map(option => option.value),
        recentRecoverInterval: null,
        showRecentRecoverInterval: false
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        alarmLevel: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        alarmType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        recentRecoverInterval: [
          { required: true, message: '不能为空', trigger: 'blur' }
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
        this.form.alarmLevel = this.localData.config.alarmLevel? this.localData.config.alarmLevel: []
        this.form.alarmType = this.localData.config.alarmType? this.localData.config.alarmType: []
        this.form.recentRecoverInterval = this.localData.config.recentRecoverInterval
        this.form.showRecentRecoverInterval = this.localData.config.showRecentRecoverInterval
      } else {
        console.log('this.form:', this.form);
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    intervalChange(value) {
      let v = parseInt(value);
      if(isNaN(v)){
        this.form.recentRecoverInterval = null
      }else if(v <= 0 ) {
        this.form.recentRecoverInterval = 1
      } else if(v > 999) {
        this.form.recentRecoverInterval = 999
      }else{
        this.form.recentRecoverInterval = v
      }
    },
    resourceIdChange(res, val) {
      if(res && res.length == 1 && res[0] === -1) {
        this.form.resourceClass = null
      }
    },
    showRecentRecoverIntervalChange(val) {
      if(!val) {
        this.form.recentRecoverInterval = null
      } else if(this.form.recentRecoverInterval == null || this.form.recentRecoverInterval == '') {
        this.form.recentRecoverInterval = 2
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
