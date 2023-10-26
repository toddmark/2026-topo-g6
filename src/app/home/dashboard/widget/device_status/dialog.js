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
          if(!arr || arr.length === 0) {
            flag = false
            break
          }
          for(let v of arr) {
            if(v === null || v === '') {
              flag = false
              break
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
    'form.includeListArray': {
      handler() {
        this.$refs.form.validateField('includeListArray');
      },
      deep: true
    }
  },
  methods: {
    getData() {
      if(this.data.config.hasSetting) {
        this.form.id = this.data.config.id
        this.form.label = this.data.label
        this.form.showLabel = this.data.showLabel
        this.form.frequency = this.data.frequency
        this.form.includeList = this.data.config.includeList
        if(this.form.includeList && this.form.includeList.length > 0) {
          this.form.includeListArray = this.form.includeList.map(item => {
            const arr = item.split(',')
            return [arr[0], arr.length > 1? arr[1]: '']
          })
        } else {
          this.form.includeListArray = [
            ['','']
          ]
        }
        this.form.excludeList = this.data.config.excludeList
        if(this.form.excludeList && this.form.excludeList.length > 0) {
          this.form.excludeListArray = this.form.excludeList.map(item => {
            const arr = item.split(',')
            return [arr[0], arr.length > 1? arr[1]: '']
          })
        } else {
          this.form.excludeListArray = [
            ['', '']
          ]
        }
      } else {
        this.form.id = this.data.config.id
        widgetService.queryWidgetById(this.data.config.id).then(res => {
          if(res.status == 200) {
            this.form.label = res.data? res.data.label: ''
            this.form.includeListArray = [['', '']]
            this.form.excludeListArray = [['', '']]
          } else {
            this.$message.error(res.message);
          }
        })
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.form.includeList = this.form.includeListArray.filter(item => {
            if(item == null || item.length === 0) {
              return false
            }
            if((item[0] == null || item[0] == '') && (item[1] == null || item[1] == '')) {
              return false
            }
            return true
          }).map(item => {
            return item[0] + ','+ item[1]
          })
          this.form.excludeList = this.form.excludeListArray.filter(item => {
            if(item == null || item.length === 0) {
              return false
            }
            if((item[0] == null || item[0] == '') && (item[1] == null || item[1] == '')) {
              return false
            }
            return true
          }).map(item => {
            return item[0] + ','+ item[1]
          })
          callback(this.form)
        } else {
          callback(null);
        }
      })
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