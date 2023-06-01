import dispatchService from '@/api/monitor/moSetting/dispatch/dispatchService.js';

export default {
  name: 'dispatch',
  components: {
  },
  computed: {
  },
  data(){
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        columns:[
          { name: "name", label: "结果名称", width:120, type:"router", router: {name: "dispatchDetail", params: "id"}}, 
          { name: "ruleName", label: "发现规则", width:120, type:"vue", vue: '<span v-for="index in 10" :key="index" :a="index">${row.totalTime}</span>'}, 
          { name: "status", label: "执行状态", type:"html", html: '<span style="color:#f00;font-size: 25px;">${row.updatedBy}</span>', width:80}, 
          { name: "startTime", label: "开始时间", type: Date, width:100}, 
          { name: "endTime", label: "结束时间", type: Date, width:100}, 
          { name: "totalTime", label: "总耗时(分)", width:100}, 
          { name: "updatedBy", label: "执行人", width:100}
        ],
        operation:{
          width: 150,
          actions: [
            {name: "del", label: "删除", icon: "account-del", permission: "report:rule:del", act: this.delDispatch, validate:(row, index)=>{
              return row.enable == "2";
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
    }

  },
  created() {
    // this.init();
  },
  activated() {
    this.$refs.table.reloadData();
  },
  methods: {
    getDispatchList(config) {
      dispatchService.queryDispatchList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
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
    batchDelDispatch() {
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
        dispatchService.deleteDispatch(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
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
    delDispatch(row) {
      if (row.enable == '1') {
        this.$message({
          message: '报表规则启用状态，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {  
        deleteDispatch.deleteDispatch([row.id]).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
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