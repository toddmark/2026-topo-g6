import dataSetService from '@/api/report/reportSetting/dataSetService.js';
import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSetDetail',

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
        reportDataSourceId: [
          { required: true, message: '请选择数据源', trigger: 'change' }
        ],
        script: [
          { required: true, message: '请输入SQL', trigger: 'blur' }
        ],
      },
      activeNames: ['1'],
      dialogTestVisible: false,
      testTableData: [],
      testTableDataCols: [],
      testTableConfig: {
        selectMode: 'null',
        columns:[
        ],
        stripe: false
      },
      reportDataSourceName: ''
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
        if(res.status == 200){
          this.form = res.data? res.data: {}
          dataSourceService.queryDataSourceById(this.form.reportDataSourceId).then(res => {
            this.reportDataSourceName = res.data.name
          })
        }else{
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'dataSetEdit',
        params: {
          id: this.id
        }
      }, true)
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
            type: (item.type == 'TIMESTAMP' || item.type == 'TIME' || item.type == 'DATE' || item.type == 'DATETIME')? Date: String
          }))
          this.testTableConfig.columns = this.testTableDataCols
          this.dialogTestVisible = true
        }else{
          this.$message.error(res.message);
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