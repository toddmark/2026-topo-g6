import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';

export default {
  name: 'reportTemplate',
  components: {
    
  },
  computed: {
  },
  created() {
    this.init();
  },
  data(){
    return {
      tableData: [],
      form: {
        name: '',
        pageNum: 1,
        pageSize: 10
      },
      // 默认显示第几页
      pageNum: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCount: 1,
      // 个数选择器（可修改）
      pageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      multipleSelection: []
    }

  },
  methods: {
    init() {
      this.getReportTemplateList()
    },
    keywordsSearch() {
      this.form.pageNum = 1
      this.getReportTemplateList()
    },
    getReportTemplateList() {
      reportTemplateService.queryReportTemplateList(this.form).then(res => {
        this.tableData = res.data.data
        this.totalCount = res.data.total
      })
    },
    addReportTemplate() {
      this.$toPage({
        name: 'reportTemplateAdd'
      });
    },
    importReportTemplate() {

    },
    exportReportTemplate(id) {

    },
    reportTemplatePreview(id) {
      reportTemplateService.previewReportTemplate(id).then(res => {
        console.log('previewReportTemplate res:', res);
      })
    },
    reportTemplateEdit(id) {
      this.$toPage({
        name: 'reportTemplateEdit',
        params: {
          id
        }
      })
    },
    reportTemplateDetail(id) {
      this.$toPage({
        name: 'reportTemplateDetail',
        params: {
          id
        }
      })
    },
    batchDelReportTemplate() {
      if(this.multipleSelection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      reportTemplateService.delReportTemplate(this.multipleSelection).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success',
            onClose: () => {
              this.form.pageNum = 1
              this.pageNum = 1
              this.getReportTemplateList()
            }
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    delReportTemplate(row) {
      if (row.dicType == '1') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      reportTemplateService.delReportTemplate([row.id]).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success',
            onClose: () => {
              this.form.pageNum = 1
              this.pageNum = 1
              this.getReportTemplateList()
            }
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    //设置表头的颜色
    headerrowClass({ rowIndex, columnIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
    // 分页
    // 每页显示的条数
    handleSizeChange(val) {
      // 改变每页显示的条数
      this.pageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.pageNum = 1;
      this.form.pageNum = this.pageNum
      this.form.pageSize = this.pageSize
      this.getReportTemplateList()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.pageNum = val;
      this.form.pageNum = this.pageNum
      this.getReportTemplateList()
    },
    getRowKeys(row){
      return row["id"]
    },
    handleSelectionChange(val) {
      this.multipleSelection = val.map(item => item.id);
    },
  },
};