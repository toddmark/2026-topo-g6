import widgetService from '@/api/home/widget/widgetService.js';
import ResourceMeta from '@/app/components/meta/resource/index.vue'
import ResourceSelect from "@/app/components/resource/select/index.vue";
import TableChart from './table/index.vue'
import metricsService from '@/api/monitor/metricsService.js';

export default {
  name: 'widgetDetail',
  components: {
    TableChart,
    ResourceMeta,
    ResourceSelect
  },
  props: {
    previewId: {
      type: Number
    }
  },
  data() {
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'concerned_indicators',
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
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '请选择资源', trigger: 'change' }
        ],
      },
      activeNames: ['1', '2'],
      step: 1,
    }
  },
  created() {
    this.form.id = this.previewId
    this.getData()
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
    resourceClassChange() {
      this.form.resourceId = null
    },

  },
};