import dataSetService from '@/api/report/reportSetting/dataSetService.js';
import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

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
          { required: true, message: '请输入数据集标识', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入数据集名称', trigger: 'blur' }
        ],
        reportDataSourceId: [
          { required: true, message: '请选择数据源', trigger: 'change' }
        ],
        script: [
          { required: true, message: '请输入SQL', trigger: 'blur' }
        ],
      },
      activeNames: ['1'],
      dialogReportDataSourceVisible: false,
      dialogTestVisible: false,
      testTableData: [],
      testTableDataCols: [],
      reportDataSourceName: '',
      reportDataSourceTableData: [],
      reportDataSourceTotalCount: 0,
      // 默认显示第几页
      reportDataSourceCurrentPage: 1,
      // 个数选择器（可修改）
      reportDataSourcePageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      reportDataSourcePageSize: 10,
      selectedDataSource: null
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
      dataSetService.queryDataSetById(this.id).then(res => {
        this.form = res.data? res.data: {}
        this.getDataSourceList()
      })
    },
    getDataSourceList() {
      dataSourceService.queryDataSourceList({pageNum: this.reportDataSourceCurrentPage, pageSize: this.reportDataSourcePageSize}).then(res => {
        this.reportDataSourceTableData = res.data.rows
        this.reportDataSourceTotalCount = res.data.total
        for(let v of this.reportDataSourceTableData.values()) {
          if(v.id == this.form.reportDataSourceId) {
            this.selectedDataSource = v
            this.reportDataSourceName = this.selectedDataSource.name
            break
          }
        }
      })
    },
    goback() {
      this.$router.go(-1)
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
        this.testTableData = res.data.rows
        this.testTableDataCols = res.data.columns
        this.dialogTestVisible = true
      })
    },
    closeTestDialog() {
      this.dialogTestVisible = true
      this.testTableData = []
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          dataSetService.editDataSet(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'dataSet'}, true)
                }
              });
            }
          })
        } else {
          return false;
        }
      });
    },
    headerrowClass({ rowIndex, columnIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
    getRowKeys(row){
      return row["id"]
    },
    openReportDataSourceDialog() {
      this.dialogReportDataSourceVisible = true
      this.$nextTick(() => {
        this.$refs.reportDataSourceTable.setCurrentRow(this.selectedDataSource);
      })
    },
     // 分页
    // 每页显示的条数
    handleSizeChange(val) {
      // 改变每页显示的条数
      this.reportDataSourcePageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.reportDataSourceCurrentPage = 1;
      this.getDataSourceList()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.reportDataSourceCurrentPage = val;
      this.getDataSourceList()
    },
    rowClick(row,column) {
      this.selectedDataSource = row
    },
    confirmAccount() {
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
      this.$refs.reportDataSourceTable.setCurrentRow()
    },
  },
};