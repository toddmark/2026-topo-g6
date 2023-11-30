import widgetService from '@/api/home/widget/widgetService.js';
import ScatterChart from './scatter/index.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'widgetDetail',
  components: {
    ScatterChart,
    resourceMeta,
  },
  props: {
    previewId: {
      type: Number
    }
  },
  data() {
    const checkIncludeList = (rule, value, callback) => {
      if (!value || value.length === 0) {
        callback(new Error('请填写生效范围'))
      } else {
        let flag = true
        for(let item of value) {
          if(item == null && item == '') {
            flag = false
            break
          }
        }
        if(!flag) {
          callback(new Error('请填写生效范围'))
        } else {
          callback()
        }
      }
    }
    const checkExcludeList = (rule, value, callback) => {
      if (value && value.length != 0) {
        let flag = true
        for(let item of value) {
          if(item == null && item == '') {
            flag = false
            break
          }
        }
        if(!flag) {
          callback(new Error('请填写排除范围'))
        } else {
          callback()
        }
      } else {
        callback()
      }
    }
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'device_status',
        label: "",
        showLabel: '1',
        frequency: 300,
        includeList: [],
        excludeList: [],
        includeListArray: [],
        excludeListArray: [],
      },
      rules: {
        label: [
          { required: true, message: '请填写生效范围', trigger: 'blur' }
        ],
        includeListArray: [
          { required: true, validator: checkIncludeList }
        ],
        excludeListArray: [
          { validator: checkExcludeList }
        ]
      },
      step: 1,
    }
  },
  created() {
    this.form.id = this.previewId
    this.getData()
  },
  computed: {
  },
  watch: {
  },
  methods: {
    getData() {
      widgetService.queryWidgetById(this.form.id).then(res => {
        if(res.status == 200) {
          this.form.label = res.data? res.data.label: ''
          this.form.includeListArray = []
          this.form.excludeListArray = []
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
  },
};