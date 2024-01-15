import dataSetService from '@/api/report/reportSetting/dataSetService.js';
import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';
import { debounce } from "lodash";

export default {
  name: 'dataSetEdit',

  data() {
    return {
      id: null,
      form: {
        alias: "",
        createdBy: "",
        createdTime: "",
        id: null,
        name: "",
        reportDataSourceId: null,
        script: "",
        description: "",
        flag: "",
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
      config: {
        pageNum: 1,
        pageSize: 15
      },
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
        this.initialData = JSON.stringify(this.form)
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
    getData() {
      return new Promise((resolve, reject) => {
        dataSetService.queryDataSetById(this.id).then(res => {
          if(res.status == 200){
            this.form = res.data? res.data: {}
            // this.$nextTick(() => {
            //   this.initialData = JSON.stringify(this.form)
            // })
            if(this.form.reportDataSourceId != null) {
              dataSourceService.queryDataSourceById(this.form.reportDataSourceId).then(res => {
                this.selectedDataSource = res.data
                this.reportDataSourceName = res.data.name
                resolve()
              })
            } else {
              resolve()
            }
          }else{
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },
    getDataSourceList(config) {
      if(!config) {
        config = {filters: [], ...this.config}
      }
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
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'dataSet'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'dataSet'
        }, true)
      }
    },
    dataSetAdd() {
      this.$toPage({
        name: 'dataSetAdd'
      });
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
        script: this.form.script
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
          dataSetService.editDataSet(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              // this.$toPage({name: 'dataSet'}, true)
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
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
        // this.$refs.reportDataSourceTable.setCurrentRow(this.selectedDataSource);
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