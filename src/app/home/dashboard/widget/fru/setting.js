import resourcePicker from "@/app/components/resource/picker/index.vue";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: 'widgetSetting',
  components: {
    resourcePicker,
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
      root: "bmc",
      form: {
        id: 0,
        name: 'fru',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceClass: '',
        resourceId: null,
        layout: 4,
        fruType: []
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        fruType: [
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
    },
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resourceId = this.localData.config.resourceId
        this.form.layout = this.localData.config.layout
        this.form.fruType = this.localData.config.fruType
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