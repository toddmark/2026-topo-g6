import analysisResultService from '@/api/monitor/analysisResultService.js';

export default {
  name: 'analysisResult',
  components: {
  },
  data(){
    return {
      config: {
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "fa_report_change"
        },
        cellStyleFun: ({row, column}) => {
          if(column.property == 'state') {
            if (row.state == "WAITING") {
              return { color: "#30B0C7" }
            } else if (row.state == "RUNNING") {
              return { color: "#F2AE00" }
            } else if (row.state == "SUCCESS") {
              return { color: "#52BC47" }
            } else if (row.state == "FAILED") {
              return { color: "#F84040" }
            }
          }
        },
        columns:[
          { name: "label", label: "结果名称", width:120, type:"template"},
          { name: "sourceLabel", label: "告警名称", width:100, type:"template"},
          { name: "type", label: "来源", width:100, type: "enum", enum: "fa_pkg_type", widthFixed: true},
          { name: "state", label: "执行状态", type:"template", enum: "fa_report_state", width:100, widthFixed: true},
          { name: "beginTime", label: "触发时间", type: Date, width: 170, widthFixed: true},
          { name: "endTime", label: "完成时间", type: Date, width: 170, widthFixed: true},
          { name: "costTime", label: "耗时", type:"template", width:130, widthFixed: true},
        ],
        operation:{
          width: 60,
          actions: [
            {name: "del", label: "删除", icon: "delete", permission: "monitor:faReport:del", act: this.delAnalysisResult},
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
    }

  },
  computed: {
  },
  created() {
  },
  methods: {
    loadPage(config){
      analysisResultService.queryAnalysisResultPage(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    getExecStatusColor(status) {
      if (status == "WAITING") {
        return "#30B0C7"
      } else if (status == "RUNNING") {
        return "#F2AE00"
      } else if (status == "SUCCESS") {
        return "#52BC47"
      } else if (status == "FAILED") {
        return "#F84040"
      }
    },
    batchDelAnalysisResult() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = selection.map(item => item.id).join(',');
        analysisResultService.deleteAnalysisResult(ids).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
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
    delAnalysisResult({id}) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        analysisResultService.deleteAnalysisResult(id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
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
