import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetSetting',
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
    const checkPropertiesArr = (rule, value, callback) => {
      if (value === null || value.length == 0) {
        callback(new Error('请选择属性设置'));
      } else {
        callback();
      }
    }
    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "",
      form: {
        id: 0,
        name: 'resource',
        label: "",
        showLabel: '1',
        frequency: -1,
        resource: [],
        chartType: "table",
        propertiesArr: [],
        graphProps: ['showUnit'],
      },
      rules: {
        label: [
          { required: true, message: '请输入面板名称', trigger: 'blur' }
        ],
        resource: [
          { required: true, message: '请选择资源类型', trigger: 'change' }
        ],
        propertiesArr: [
          { validator: checkPropertiesArr, required: true, trigger: 'change' }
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
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    }
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resource = this.localData.config.resource
        this.form.chartType = this.localData.config.chartType
        this.form.propertiesArr = this.localData.config.propertiesArr
        this.form.graphProps = this.localData.config.graphProps? this.localData.config.graphProps: []
      } else {
        this.form.id = this.localData.config.id
        widgetService.queryWidgetById(this.localData.config.id).then(res => {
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