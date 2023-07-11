import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSourceAdd',

  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        dbType: "",
        description: "",
        dsType: "",
        flag: "1",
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
      showPwd: false,
      initialData: null
    }
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'dataSource'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'dataSource'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          dataSourceService.addDataSource(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'dataSourceEdit',
                params: {
                  id: res.data
                }
              }, true)
            }else{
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