import reportItemsService from '@/api/report/reportItems/reportItemsService.js';
import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';

export default {
  name: 'reportItems',
  components: {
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
      currLevel: 1,
      currRuleId: null,
      tableData: [],
      config: {
        category: null,
      },
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_record_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'status') {
            if (row.status == "0") {
              return { color: "#67C8FF" }
            } else if (row.status == "1") {
              return { color: "#FFF84F" }
            } else if (row.status == "2") {
              return { color: "#59E443" }
            } else if (row.status == "3") {
              return { color: "#E46043" }
            }
          }
        },
        columns:[{ name: "reportName", label: "报表名称", width:120, type:"router", router: {name: "reportItemsDetail", params: "id"}}, 
          { name: "category", label: "报表类型", type:"enum", enum: "report_category", width:100},
          { name: "reportRuleName", label: "报表规则", width:120, search: false},
          { name: "createdTime", label: "开始时间", type: Date, width:100}, 
          { name: "endTime", label: "结束时间", type: Date, width:100}, 
          { name: "duration", label: "总耗时(秒)", width:100}, 
          { name: "status", label: "执行状态", type:"template", enum: "report_exec_status", width:100}, 
          { name: "mode", label: "执行方式", type:"enum", enum: "report_exec_mode", width:100}, 
          { name: "operator", label: "执行人", width:100}],
        operation:{
          actions: [{name: "del", label: "删除", icon: "delete", permission: "report:record:del", act: this.delReportItems}]
        },
        sort: { column: 'createdTime',order: 'desc'},
      },
      typeTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_record_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'status') {
            if (row.status == "0") {
              return { color: "#67C8FF" }
            } else if (row.status == "1") {
              return { color: "#FFF84F" }
            } else if (row.status == "2") {
              return { color: "#59E443" }
            } else if (row.status == "3") {
              return { color: "#E46043" }
            }
          }
        },
        columns:[{ name: "reportName", label: "报表名称", width:120, type:"router", router: {name: "reportItemsDetail", params: "id"}}, 
          { name: "reportRuleName", label: "报表规则", width:120, search: false},
          { name: "createdTime", label: "开始时间", type: Date, width:100}, 
          { name: "endTime", label: "结束时间", type: Date, width:100}, 
          { name: "duration", label: "总耗时(秒)", width:100}, 
          { name: "status", label: "执行状态", type:"template", enum: "report_exec_status", width:100}, 
          { name: "mode", label: "执行方式", type:"enum", enum: "report_exec_mode", width:100}, 
          { name: "operator", label: "执行人", width:100}],
        operation:{
          actions: [{name: "del", label: "删除", icon: "delete", permission: "report:record:del", act: this.delReportItems}]
        },
        sort: { column: 'createdTime',order: 'desc'},
      },
      ruleTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_record_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'status') {
            if (row.status == "0") {
              return { color: "#67C8FF" }
            } else if (row.status == "1") {
              return { color: "#FFF84F" }
            } else if (row.status == "2") {
              return { color: "#59E443" }
            } else if (row.status == "3") {
              return { color: "#E46043" }
            }
          }
        },
        columns:[{ name: "reportName", label: "报表名称", width:120, type:"router", router: {name: "reportItemsDetail", params: "id"}}, 
          { name: "createdTime", label: "开始时间", type: Date, width:100}, 
          { name: "endTime", label: "结束时间", type: Date, width:100}, 
          { name: "duration", label: "总耗时(秒)", width:100}, 
          { name: "status", label: "执行状态", type:"template", enum: "report_exec_status", width:100}, 
          { name: "mode", label: "执行方式", type:"enum", enum: "report_exec_mode", width:100}, 
          { name: "operator", label: "执行人", width:100}],
        operation:{
          actions: [{name: "del", label: "删除", icon: "delete", permission: "report:record:del", act: this.delReportItems}]
        },
        sort: { column: 'createdTime',order: 'desc'},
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
    this.initTree();
  },
  methods: {
    loadPage(config){
      const filters = []
      if(config.filters && config.filters.length > 0) {
        config.filters.forEach(f => {
          filters.push(f)
        })
      }
      if(this.config.filters && this.config.filters.length > 0) {
        this.config.filters.forEach(f => {
          if(filters.findIndex(i => i.column == f.column) < 0) {
            filters.push(f)
          }
        })
      }
      config = {...this.config, ...config, filters: filters}
      reportItemsService.queryReportItemsList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          if(this.currLevel == 2) {
            this.typeTableConfig.total = res.data.total
          } else if(this.currLevel == 3) {
            this.ruleTableConfig.total = res.data.total
          } else {
            this.tableConfig.total = res.data.total
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    initTree() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      reportRuleService.queryAllRule().then(res => {
        this.rulesData[0].children = []
        const reportCategoryOptions = {}
        dictionaryCache.report_category.options.forEach(item => {
          reportCategoryOptions[item.value] = item
        })
        let totalCount = 0
        const dataCategory = {}
        res.data && res.data.forEach(data => {
          if(dataCategory[data.category] == null) {
            dataCategory[data.category] = []
          }
          dataCategory[data.category].push(data)
          totalCount += data.count
        })
        for(let [category, value] of Object.entries(reportCategoryOptions)) {
          const dataArr = dataCategory[category]? dataCategory[category]: []
          let count = 0
          dataArr.forEach(item => {
            count += item.count
          })
          this.rulesData[0].children.push({
            id: category,
            label: `${value.label}(${count})`,
            children: dataArr.map(item => ({
              id: item.id,
              category: category,
              label: `${item.name}(${item.count != null? item.count: 0})`
            }))
          })
        }
        this.rulesData[0].label = `所有(${totalCount})`
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(-1)
        })
      })
    },
    nodeClick(data, node) {
      this.config.filters = []
      if(node.level == 1) { 
        this.config.category = null
      } else if(node.level == 2) {
        this.config.category = data.id
      } else if(node.level == 3) {
        this.config.category = data.category
        this.config.filters.push({ column: 'reportRuleId', comparison: "EQ", params: data.id, condition: "AND" })
      }
      this.currLevel = node.level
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
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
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
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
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