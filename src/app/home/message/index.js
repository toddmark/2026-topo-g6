import LeftRightTemplate from '@/components/template/left-right-template';
import userService from "@/api/userService";

export default {
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  data() {
    return {
      type: "1",
      alarmConfig: {
        refresh: {
          topics: "notice_message_" + this.$store.getters.userInfo.id,
        },
        selectMode: "multi",
        columns: [{ name: "title", label: "告警内容", type: "template", width: 300 },
        { name: "time", label: "时间", type: Date, width: 100 },
        { name: "alarm_status", label: "类型", type: "template", search: false, width: 100 },
        { name: "status", label: "状态", enum: "message_status", type: "template", width: 100 },
        ],
        operation: {
          actions: [{ name: "del", label: "删除", icon: "delete", isPermission: 'false', act: this.del }]
        },
        sort: { column: 'time', order: 'desc' },
        stripe: false
      },
      page: [],
    };
  },
  created() { },
  methods: {
    typeClick(type) {
      this.type = type;
    },
    loadPage(config) {
      let params = JSON.parse(JSON.stringify(config));
      params.type = this.type;
      userService.pageMessage(params).then(res => {
        if (res.status == 200) {
          for (let row of res.data.rows) {
            let content = {};
            try {
              content = JSON.parse(row.content);
            } catch (ex) {
              console.log(ex);
            }
            row.content = content;
          }
          this.page = res.data.rows;
          this.alarmConfig.total = res.data.total
        } else {
          this.$message.error("读取消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    readAll() {
      userService.readAllMessage().then(res => {
        if (res.status == 200) {
        } else {
          this.$message.error("全部已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    del({id}) { 
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        userService.delMessage([id]).then(res => {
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
    batchDel() {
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
        userService.delMessage(this.multipleSelection).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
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
    readAndGoDetail(row) {
      userService.readMessage(row.id).then(res => {
        if (res.status == 200) {
          this.show = false;
          this.$toPage({name: 'alarmDetail', params: {id: row.messageId}})
        } else {
          this.$message.error("已读消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    getStatusColor(status) {
      if (status == "2") {
        return "#F84040"
      } else {
        return ""
      }
    },
  },
};