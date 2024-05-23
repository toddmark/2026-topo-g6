import dataSetService from '@/api/report/reportSetting/dataSetService.js';
import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSetAdd',

  data() {
    return {
      id: null,
      form: {
        alias: "",
        createdBy: "",
        createdTime: "",
        name: "",
        reportDataSourceId: null,
        script: "",
        description: "",
        flag: "1",
        updatedBy: "",
        updatedTime: ""
      },
      rules: {
        alias: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        reportDataSourceId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        script: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      dialogReportDataSourceVisible: false,
      dialogTestVisible: false,
      testTableData: [],
      testTableDataCols: [],
      testTableConfig: {
        selectMode: 'null',
        columns:[
        ],
      },
      reportDataSourceName: '',
      tableConfig: {
        selectMode: "single",
        refresh: {
          topics: "report_data_source_change"
        },
        columns:[
          { name: "name", label: "数据源名称", width:120},
          { name: "dsType", label: "数据源类型", type:"enum", enum: "report_ds_type", width:80},
          { name: "description", label: "描述", width:150, sortable:false},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      selectedDataSource: null,
      initialData: null
    }
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    getDataSourceList(config) {
      dataSourceService.queryDataSourceList(config).then(res => {
        if(res.status == 200){
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "dataSet",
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
            name: "dataSet",
          },
          close: true,
        });
      }
    },
    testDataSet() {
      if(this.form.reportDataSourceId == null) {
        this.$message({
          message: '请选择数据源',
          type: 'warning'
        });
        return
      }
      if(!this.form.script || !this.form.script.trim()) {
        this.$message({
          message: '请输入SQL',
          type: 'warning'
        });
        return
      }
      dataSetService.testDataSet({
        reportDataSourceId: this.form.reportDataSourceId,
        script: this.form.script.trim()
      }).then(res => {
        if(res.status == 200){
          this.testTableData = res.data.rows
          this.testTableDataCols = res.data.columns.map(item => ({
            name: item.column,
            label: item.column,
            type: (item.type == 'TIMESTAMP' || item.type == 'TIME' || item.type == 'DATE' || item.type == 'DATETIME')? Date: String,
            width: 100,
          }))
          this.testTableConfig.columns = this.testTableDataCols
          this.dialogTestVisible = true
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    closeTestDialog() {
      this.dialogTestVisible = false
      this.testTableData = []
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.alias != '' && !numRe.test(this.form.alias)) {
            this.$message({
              message: '标识必须为英文、下划线或数字',
              type: 'warning',
            })
            return false
          }
          if (this.form.alias != '' && /^\d/.test(this.form.alias)) {
            this.$message({
              message: '标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if(!this.form.name) {
            this.form.name = this.form.alias
          }
          dataSetService.addDataSet(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'dataSetEdit',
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
    },
    openReportDataSourceDialog() {
      this.dialogReportDataSourceVisible = true
      this.$nextTick(() => {
        // this.$refs.table.setCurrentRow(this.selectedDataSource);
      })
    },
    confirmAccount() {
      this.selectedDataSource = this.$refs.table.getSelection()
      if (this.selectedDataSource == null) {
        this.$message({
          message: '请选择数据源',
          type: 'warning'
        });
        return
      }
      this.form.reportDataSourceId = this.selectedDataSource.id
      this.reportDataSourceName = this.selectedDataSource.name
      this.dialogReportDataSourceVisible = false
      // this.$refs.table.setCurrentRow()
    },
  },
};
