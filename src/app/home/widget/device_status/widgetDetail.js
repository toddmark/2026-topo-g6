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
    const checkExcludeList = (rule, value, callback) => {
      if (value && value.length != 0) {
        let flag = true
        for(let arr of value) {
          if(!flag) {
            break
          }
          if(!arr || arr.length === 0) {
            flag = false
            break
          }
          let hasNotNull = false
          for(let v of arr) {
            if(v != null && v != '') {
              hasNotNull = true
              break
            }
          }
          for(let v of arr) {
            if(v === null || v === '') {
              if(hasNotNull) {
                flag = false
                break
              }
            } else {
              const ips = v.split('.')
              for(let i of ips) {
                if(i === null || i === '') {
                  flag = false
                  break
                }
              }
            }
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
          this.form.includeListArray = [['','']]
          this.form.excludeListArray = [['','']]
        } else {
          this.$message.error(res.message);
        }
      })
    },
    showChart() {
      this.step = 2
    },
    addIncludeList() {
      this.form.includeListArray.push(['', ''])
    },
    delIncludeList(index) {
      this.form.includeListArray.splice(index, 1)
    },
    addExcludeList() {
      this.form.excludeListArray.push(['', ''])
    },
    delExcludeList(index) {
      this.form.excludeListArray.splice(index, 1)
    },
    updateEndIp(item, params) {
      if(params.num != 4 && params.value != null && params.value != '') {
        if(item[1] == null || item[1] == '') {
          item[1] = '...'
        }
        const items = item[1].split('.')
        items[params.num - 1] = params.value
        item[1] = items.join('.')
      }
    }
  },
};