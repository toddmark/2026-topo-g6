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
      config: {
        pageNum: 1,
        pageSize: 10,
        category: null,
      },
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        columns:[{ name: "reportRuleName", label: "报表规则", width:120, search: false},
          { name: "reportName", label: "报表名称", width:120, type:"router", router: {name: "reportItemsDetail", params: "id"}}, 
          { name: "createdTime", label: "开始时间", type: Date, width:100}, 
          { name: "endTime", label: "结束时间", type: Date, width:100}, 
          { name: "duration", label: "总耗时(秒)", width:100}, 
          { name: "status", label: "执行状态", type:"template", width:100}, 
          { name: "mode", label: "执行方式", type:"enum", enum: "report_exec_mode", width:100}, 
          { name: "updatedBy", label: "执行人", type:"person", width:100}],
        operation:{
          actions: [{name: "del", label: "删除", icon: "account-del", permission: "report:record:del", act: this.delReportItems}]
        },
        sort: { column: 'createdTime',order: 'desc'},
        stripe: false
      },
      page: [],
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
    this.init()
  },
  methods: {
    loadPage(config){
      config = {...this.config, ...config}
      reportItemsService.queryReportItemsList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    init() {
      //const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
      const dictionaryCache = this.$store.getters.dictionaryInfo
      console.log('dictionaryCache:', dictionaryCache);
      reportItemsService.queryByRuleName().then(res => {
        this.rulesData[0].children = []
        const reportCategoryOptions = {}
        dictionaryCache.report_category.options.forEach(item => {
          reportCategoryOptions[item.value] = item
        })
        let totalCount = 0 
        res.data && res.data.forEach(data => {
          totalCount += data.count
          this.rulesData[0].children.push({
            id: data.category,
            label: `${reportCategoryOptions[data.category].label}(${data.count})`
          })
        })
        this.rulesData[0].label = `所有(${totalCount})`
        this.$refs.table.reloadData();
      })
    },
    nodeClick(data,node) {
      this.config.category = data.id == -1? null: data.id
      this.$refs.table.reloadData();
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    getExecStatusColor(status) {
      if (status == "0") {
        return "blue-column"
      } else if (status == "1") {
        return "yellow-column"
      } else if (status == "2") {
        return "green-column"
      } else if (status == "3") {
        return "red-column"
      }
    },
    batchDelReportItems() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        reportItemsService.delReportItems(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                // this.$refs.table.reloadData();
                this.init()
              }
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        }) 
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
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
    delReportItems({id}) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        reportItemsService.delReportItems([id]).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                // this.$refs.table.reloadData();
                this.init()
              }
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
  },
};