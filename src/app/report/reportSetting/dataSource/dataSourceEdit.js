import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';
import JDBC from './dsType/JDBC.vue'
import PERFORMANCE from './dsType/PERFORMANCE.vue'
import { debounce } from "lodash";

export default {
  name: 'dataSourceEdit',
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
        dsType: "",
        flag: "",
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
      dsForm: null,
      initialData: null
    }
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.id = this.$route.params.id
    this.getData().then(() => {
      this.$nextTick(() => {
        const tempForm = Object.assign({}, this.form, this.dsForm)
        this.initialData = JSON.stringify(tempForm)
        this.$watchPropsChange(['form', 'dsForm'] )
      })
    })
  },
  methods: {
    getData() {
      return dataSourceService.queryDataSourceById(this.id).then(res => {
        if(res.status == 200) {
          const data = res.data? res.data: {}
          this.form = {
            createdBy: data.createdBy,
            createdTime: data.createdTime,
            dsType: data.dsType,
            flag: data.flag,
            id: data.id,
            name: data.name,
            updatedBy: data.updatedBy,
            updatedTime: data.updatedTime,
          }
          if(this.form.dsType === 'JDBC') {
            this.dsForm = {
              dbType: data.dbType,
              description: data.description, 
              url: data.url,
              username: data.username,
              password: data.password,
            }
          } else if(this.form.dsType === 'PERFORMANCE') {
            this.dsForm = {
              dbType: data.dbType,
              description: data.description, 
            }
          }
          // this.$nextTick(() => {
          //   const tempForm = Object.assign({}, this.form, this.dsForm)
          //   this.initialData = JSON.stringify(tempForm)
          // })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      let dsForm = null
      if(this.form.dsType === 'JDBC') {
        dsForm = this.$refs.JDBC.getForm()
      } else if(this.form.dsType === 'PERFORMANCE') {
        dsForm = this.$refs.PERFORMANCE.getForm()
      }
      const tempForm = Object.assign({}, this.form, dsForm)
      if(JSON.stringify(tempForm) !== this.initialData) {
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
    dataSourceAdd() {
      this.$toPage({
        name: 'dataSourceAdd'
      });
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
            dataSourceService.editDataSource(tempForm).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
                this.getData().then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                })
              } else {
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