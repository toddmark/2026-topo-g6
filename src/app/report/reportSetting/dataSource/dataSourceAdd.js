import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSourceAdd',
  //限制输入的手机号位数，使用自定义指令方法来实现
  directives: {
    //自定义指令的名字
    numberOnly: {
      bind: function (e) {
        e.handler = function () {
          e.value = e.value.replace(/\D+/, '')
        }
        e.addEventListener('input', e.handler)
      },
      unbind: function (e) {
        e.removeEventListener('input', e.handler)
      }
    }
  },

  data() {
    return {
      id: null,
      form: {
        alias: "",
        createdBy: "",
        createdTime: "",
        dbType: "",
        description: "",
        dsType: "",
        flag: "2",
        id: 0,
        name: "",
        password: "",
        updatedBy: "",
        updatedTime: "",
        url: "",
        username: ""
      },
      rules: {
        name: [
          { required: true, message: '请输入数据源名称', trigger: 'blur' }
        ],
        url: [
          { required: true, message: '请输入URL', trigger: 'blur' }
        ],
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
      },
      activeNames: ['1'],
    }
  },
  created() {
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  methods: {
    goback() {
      this.$router.go(-1)
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          dataSourceService.addDataSource(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'dataSource'}, true)
                }
              });
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};