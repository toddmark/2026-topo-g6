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
    return {
      id: null,
      root: "network",
      form: {
        id: 0,
        name: 'network_hardware',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
        hardwareType: '',
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '请选择资源', trigger: 'change' }
        ],
        hardwareType: [
          { required: true, message: '请选择硬件类型', trigger: 'change' }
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
        this.form.resourceClass = this.data.config.resourceClass
        this.form.resourceId = this.data.config.resourceId
        this.form.hardwareType = this.data.config.hardwareType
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
    resourceClassChange(val) {
      this.form.resourceId = null
    },
  },
};