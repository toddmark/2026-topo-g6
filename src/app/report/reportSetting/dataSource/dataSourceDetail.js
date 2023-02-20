import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSourceDetail',
  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        dbType: "",
        description: "",
        dsType: "",
        flag: "",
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
      showPwd: false
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  methods: {
    getData() {
      dataSourceService.queryDataSourceById(this.id).then(res => {
        if(res.status == 200) {
          this.form = res.data? res.data: {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'dataSourceEdit',
        params: {
          id: this.id
        }
      }, true)
    },
    dataSourceAdd() {
      this.$toPage({
        name: 'dataSourceAdd'
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          dataSourceService.editDataSource(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'dataSource'}, true)
                }
              });
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};