import LeftRightTemplate from '@/components/template/left-right-template';
import reportItemsService from '@/api/report/reportItems/reportItemsService.js';


export default {
  name: 'reportItems',
  components: {
    LeftRightTemplate
  },
  data(){
    return {
      filterText: '',
      rulesData: [{
        id: -1,
        label: '所有',
        children: []
      }],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      currRuleId: null,
      tableData: [],
      form: {
        category: '',
        pageNum: 1,
        pageSize: 10
      },
      // 默认显示第几页
      currentPage: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCount: 1,
      // 个数选择器（可修改）
      pageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      multipleSelection: []
    }

  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  computed: {
  },
  created() {
    this.init();
  },
  activated() {
    this.getReportItemsList()
  },
  methods: {
    init() {
      const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
      reportItemsService.queryByRuleName().then(res => {
        this.rulesData[0].children = []
        const reportCategoryOptions = {}
        dictionaryCache.report_category.options.forEach(item => {
          reportCategoryOptions[item.value] = item
        })
        let totalCount =0 
        res.data && res.data.forEach(data => {
          totalCount += data.count
          this.rulesData[0].children.push({
            id: data.category,
            label: `${reportCategoryOptions[data.category].label}(${data.count})`
          })
        })
        this.rulesData[0].label = `所有(${totalCount})`
        this.getReportItemsList()
      })
    },
    nodeClick(data,node) {
      this.form.category = data.id
      this.getReportItemsList()
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    getReportItemsList() {
      reportItemsService.queryReportItemsList(this.form).then(res => {
        this.tableData = res.data.rows
        this.totalCount = res.data.total
      })
    },
    batchDelReportItems() {
      if(this.multipleSelection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      reportItemsService.delReportItems(this.multipleSelection).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          });
          this.form.pageNum = 1
          this.currentPage = 1
          this.getReportItemsList()
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    reportItemsDetail(id) {
      this.$toPage({
        name: 'reportItemsDetail',
        params: {
          id
        }
      })
    },
    delReportItems(id) {
      reportItemsService.delReportItems([id]).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    // 分页
    // 每页显示的条数
    handleSizeChange(val) {
      // 改变每页显示的条数
      this.pageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPage = 1;
      this.form.pageNum = this.currentPage
      this.form.pageSize = this.pageSize
      this.getReportItemsList()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.currentPage = val;
      this.form.pageNum = this.currentPage
      this.getReportItemsList()
    },
    getRowKeys(row){
      return row["id"]
    },
    handleSelectionChange(val) {
      this.multipleSelection = val.map(item => item.id);
    },
  },
};