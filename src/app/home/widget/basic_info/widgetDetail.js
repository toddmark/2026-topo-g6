import widgetService from '@/api/home/widget/widgetService.js';
import FormChart from './form/index.vue'
import ResourceMeta from '@/app/components/meta/resource/index.vue'
import ResourceSelect from "@/app/components/resource/select/index.vue";
import metricsService from '@/api/monitor/metricsService.js';

export default {
  name: 'widgetDetail',
  components: {
    FormChart,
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
        name: 'alarm',
        label: "",
        showLabel: '1',
        frequency: 300,
        resourceClass: '',
        resourceId: null,
        resouceGenera: ''
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        resourceId: [
          { required: true, message: '请选择实例', trigger: 'change' }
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
    showChart() {
      this.step = 2
    },
    resourceClassChange(val) {
      this.form.resourceId = null
      for(const genera of this.$refs.resourceClass.options) {
        if(genera.name === val) {
          this.form.resouceGenera = genera.name
          break
        } else if(genera.children && genera.children.length > 0) {
          this.getGeneral(genera, genera.children, val)
        }
      }
    },
    getGeneral(genera, children, val) {
      for(const item of children) {
        if(item.name === val) {
          this.form.resouceGenera = genera.name
          break
        }
      }
      for(const item of children) {
        if(item.children && item.children.length > 0) {
          this.getGeneral(genera, item.children, val)
        }
      }
    },

  },
};