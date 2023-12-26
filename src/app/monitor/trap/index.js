import trapSettingService from '@/api/monitor/trapSettingService.js';

export default {
  name: 'trap',
  components: {
  },
  computed: {
  },
  data(){
    return {
      tableConfig: {
        selectMode: "multi",
        // refresh: {
        //   topics: ""
        // },
        columns:[
          { name: "ip", label: "IP", width:120, type:"router", router: {name: "trapDetail", params: "id"}}, 
          { name: "version", label: "版本", width: 80}, 
          { name: "type", label: "类型", type: "enum", enum: "generic_trap", width: 120 },
          { name: "collectTime", label: "接收时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 60,
          actions: [
            {name: "del", label: "删除", icon: "delete", act: this.delTrap}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      multipleSelection: []
    }
  },
  created() {
  },
  methods: {
    queryTrapList(config) {
      trapSettingService.queryTrapList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    delTrap(row) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {    
        trapSettingService.deleteTrap([row.id]).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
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
    batchDelTrap() {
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
        trapSettingService.deleteTrap(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },
  },
};