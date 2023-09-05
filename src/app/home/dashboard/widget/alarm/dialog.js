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
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'alarm',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        // resourceClass: [
        //   { required: true, message: '请选择资源类型', trigger: 'change' }
        // ],
        // resourceId: [
        //   { required: true, message: '请选择资源', trigger: 'change' }
        // ],
      },
      activeNames: ['1', '2'],
      page: [],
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
    resourceClassChange() {
      this.form.resourceId = null
    },
  },
};