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
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "",
      form: {
        id: 0,
        name: 'device_status',
        label: "",
        showLabel: '1',
        frequency: -1,
        includeList: [],
        excludeList: [],
        includeListArray: [],
        excludeListArray: [],
        showByType: 0,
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
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    },
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.includeList = this.localData.config.includeList
        this.form.showByType = this.localData.config.showByType
        if(this.form.includeList && this.form.includeList.length > 0) {
          this.form.includeListArray = this.form.includeList.map(item => {
            const arr = item.split(',')
            if(arr && arr.length > 1) {
              return arr[0] + '-' + arr[1]
            }
          })
        } else {
          this.form.includeListArray = []
        }
        this.form.excludeList = this.localData.config.excludeList
        if(this.form.excludeList && this.form.excludeList.length > 0) {
          this.form.excludeListArray = this.form.excludeList.map(item => {
            const arr = item.split(',')
            if(arr && arr.length > 1) {
              return arr[0] + '-' + arr[1]
            }
          })
        } else {
          this.form.excludeListArray = []
        }
      } else {
        this.form.id = this.localData.config.id
        widgetService.queryWidgetById(this.localData.config.id).then(res => {
          if(res.status == 200) {
            this.form.label = res.data? res.data.label: ''
            this.form.includeListArray = []
            this.form.excludeListArray = []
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
            if(item == null || item === '') {
              return false
            }
            return true
          }).map(item => {
            const items = item.split('-')
            return items[0] + ','+ items[1]
          })
          this.form.excludeList = this.form.excludeListArray.filter(item => {
            if(item == null || item === '') {
              return false
            }
            return true
          }).map(item => {
            const items = item.split('-')
            return items[0] + ','+ items[1]
          })
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
  },
};