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
      effectIpTypeOptions: [
        { value: 'all', label: '全网段'},
        { value: 'custom', label: '自定义'}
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
        this.form.effectIpType = this.data.config.effectIpType
        this.form.includeList = this.data.config.includeList
        if(this.form.includeList && this.form.includeList.length > 0) {
          this.form.includeListArray = this.form.includeList.map(item => {
            const arr = item.split(',')
            const startArr = arr[0].split('.')
            const endArr = arr.length > 1? arr[1].split('.'): null
            return endArr? [
              startArr[0],
              startArr[1],
              startArr[2],
              startArr[3],
              endArr[3],
            ]: [
              startArr[0],
              startArr[1],
              startArr[2],
              startArr[3],
              '',
            ]
          })
        } else {
          this.form.includeListArray = [
            [
              '',
              '',
              '',
              '',
              ''
            ]
          ]
        }
        this.form.excludeList = this.data.config.excludeList
        if(this.form.excludeList && this.form.excludeList.length > 0) {
          this.form.excludeListArray = this.form.excludeList.map(item => {
            const arr = item.split(',')
            const startArr = arr[0].split('.')
            const endArr = arr.length > 1? arr[1].split('.'): null
            return endArr? [
              startArr[0],
              startArr[1],
              startArr[2],
              startArr[3],
              endArr[3],
            ]: [
              startArr[0],
              startArr[1],
              startArr[2],
              startArr[3],
              '',
            ]
          })
        } else {
          this.form.excludeListArray = [
            [
              '',
              '',
              '',
              '',
              ''
            ]
          ]
        }
      } else {
        this.form.id = this.data.config.id
        widgetService.queryWidgetById(this.data.config.id).then(res => {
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
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.form.includeList = this.form.includeListArray.map(item => {
            return item[0] + '.'+ item[1] + '.' + item[2] + '.' + item[3] + ',' + item[0] + '.'+ item[1] + '.' + item[2] + '.' + item[4]
          })
          this.form.excludeList = this.form.excludeListArray.map(item => {
            return item[0] + '.'+ item[1] + '.' + item[2] + '.' + item[3] + ',' + item[0] + '.'+ item[1] + '.' + item[2] + '.' + item[4]
          })
          callback(this.form)
        } else {
          callback(null);
        }
      })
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