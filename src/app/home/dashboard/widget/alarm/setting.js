import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";

export default {
  name: 'widgetSetting',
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
        resourceClass: '',
        resourceId: null,
        alarmLevel: [],
        alarmType: [],
        recentRecoverInterval: '',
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
        console.log('this.form.alarmType:', this.form.alarmType);
        this.form.recentRecoverInterval = this.localData.config.recentRecoverInterval
        this.form.showRecentRecoverInterval = this.localData.config.showRecentRecoverInterval
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    focusValid(e) {
      e.target.value = e.target.value.replace(/^0+/, '')
      if(e.target.value != null && e.target.value != '') {
        e.target.value = e.target.value.replace(/[^\d]/g,'')
      }
    },
    blurValid(e) {
      if(parseInt(e.target.value) <= 0 ) {
        e.target.value = 1
      } else if(parseInt(e.target.value) > 999) {
        e.target.value = 999
      }
    },
    getForm(callback) {
      console.log('this.form:', this.form);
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