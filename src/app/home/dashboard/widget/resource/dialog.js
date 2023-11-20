import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetDialog',
  components: {
    resourceMeta,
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
      root: "",
      form: {
        id: 0,
        name: 'resource',
        label: "",
        showLabel: '1',
        frequency: 300,
        resource: [],
        chartType: "bar",
        graphProps: ['showUnit'],
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resource: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ]
      },
      // chartTypeOptions: [
      //   { value: 'bar', label: '柱状图'},
      //   { value: 'pie', label: '饼状图'},
      //   { value: 'line', label: '折线图'},
      // ]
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
    }
  },
  methods: {
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.resource = this.data.config.resource
        this.form.chartType = this.data.config.chartType
        this.form.graphProps = this.data.config.graphProps? this.data.config.graphProps: []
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
    }
  },
};