import widgetService from '@/api/home/widget/widgetService.js';
import ListChart from './list/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import metricsService from '@/api/monitor/metricsService.js';

export default {
  name: 'widgetDetail',
  components: {
    ListChart,
    resourceMeta,
    resourcePicker
  },
  props: {
    previewId: {
      type: Number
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
      step: 1,
    }
  },
  created() {
    this.form.id = this.previewId
    this.getData()
  },
  watch: {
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
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
    showChart() {
      this.step = 2
    },
    resourceClassChange(val) {
      this.form.resourceId = null
    },
  },
};