import widgetService from '@/api/home/widget/widgetService.js';
import ResourceMeta from '@/app/components/resourceMeta/index.vue'

export default {
  name: 'widgetDialog',
  components: {
    ResourceMeta,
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
        name: 'resource',
        label: "",
        showLabel: '1',
        frequency: 300,
        resource: [],
        chartType: "bar",
        showLegend: true,
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resource: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ]
      },
      activeNames: ['1', '2'],
      chartTypeOptions: [
        { value: 'bar', label: '柱状图'},
        { value: 'pie', label: '饼状图'},
        { value: 'line', label: '折线图'},
      ]
    }
  },
  created() {
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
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
        this.form.showLegend = this.data.config.showLegend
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