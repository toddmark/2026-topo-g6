import widgetService from '@/api/home/widget/widgetService.js';
import ScatterChart from './scatter/index.vue'
import ResourceMeta from '@/app/components/resourceMeta/index.vue'

export default {
  name: 'widgetDetail',
  components: {
    ScatterChart,
    ResourceMeta,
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
        for(let arr of value) {
          if(!flag) {
            break
          }
          for(let v of arr) {
            if(v === null || v === '') {
              flag = false
              break
            }
          }
        }
        if(!flag) {
          callback(new Error('请填写生效范围'))
        } else {
          callback()
        }
      }
    }
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: 'ip_status',
        label: "",
        showLabel: '1',
        frequency: 300,
        effectIpType: 'all',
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
        ]
      },
      activeNames: ['1', '2'],
      step: 1,
      effectIpTypeOptions: [
        { value: 'all', label: '全网段'},
        { value: 'custom', label: '自定义'}
      ]
    }
  },
  created() {
    this.form.id = this.previewId
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  computed: {
  },
  watch: {
    'form.includeListArray': {
      handler() {
        this.$refs.form.validateField('includeListArray');
      },
      deep: true
    }
  },
  methods: {
    getData() {
      widgetService.queryWidgetById(this.form.id).then(res => {
        if(res.status == 200) {
          this.form.label = res.data? res.data.label: ''
          this.form.includeListArray = [
            [
              '',
              '',
              '',
              '',
              ''
            ]
          ]
          this.form.excludeListArray = [
            [
              '',
              '',
              '',
              '',
              ''
            ]
          ]
        } else {
          this.$message.error(res.message);
        }
      })
    },
    showChart() {
      this.step = 2
    },
    addIncludeList() {
      this.form.includeListArray.push([
        '',
        '',
        '',
        '',
        ''
      ])
    },
    delIncludeList(index) {
      this.form.includeListArray.splice(index, 1)
    },
    addExcludeList() {
      this.form.excludeListArray.push([
        '',
        '',
        '',
        '',
        ''
      ])
    },
    delExcludeList(index) {
      this.form.excludeListArray.splice(index, 1)
    }
  },
};