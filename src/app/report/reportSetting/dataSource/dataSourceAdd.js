import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';
import JDBC from './dsType/JDBC.vue'
import PERFORMANCE from './dsType/PERFORMANCE.vue'

export default {
  name: 'dataSourceAdd',
  components: {
    JDBC,
    PERFORMANCE
  },
  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        dsType: "JDBC",
        flag: "1",
        id: 0,
        name: "",
        updatedBy: "",
        updatedTime: "",
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      initialData: null
    }
  },
  mounted() {
    let dsForm = null
    if(this.form.dsType === 'JDBC') {
      dsForm = this.$refs.JDBC.getForm()
    } else if(this.form.dsType === 'PERFORMANCE') {
      dsForm = this.$refs.PERFORMANCE.getForm()
    }
    const tempForm = Object.assign({}, this.form, dsForm)
    this.initialData = JSON.stringify(tempForm)
  },
  methods: {
    goback() {
      let dsForm = null
      if(this.form.dsType === 'JDBC') {
        dsForm = this.$refs.JDBC.getForm()
      } else if(this.form.dsType === 'PERFORMANCE') {
        dsForm = this.$refs.PERFORMANCE.getForm()
      }
      const tempForm = Object.assign({}, this.form, dsForm)
      if(JSON.stringify(tempForm) !== this.initialData) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "dataSource",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "dataSource",
          },
          close: true,
        });
      }
    },
    save() {
      if(this.form.dsType === 'JDBC') {
        this.$refs.JDBC.validateForm(vd => {
          this.validateForm(vd, this.$refs.JDBC.getForm())
        })

      } else if(this.form.dsType === 'PERFORMANCE') {
        this.$refs.PERFORMANCE.validateForm(vd => {
          this.validateForm(vd, this.$refs.PERFORMANCE.getForm())
        })
      }
    },
    validateForm(vd, dsForm) {
      if(vd) {
        this.$refs.form.validate((valid) => {
          if (valid) {
            const tempForm = Object.assign({}, this.form, dsForm)
            dataSourceService.addDataSource(tempForm).then(res => {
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
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            return false;
          }
        });

      } else {
        this.$refs.form.validate()
        return false;
      }
    }
  },
};
