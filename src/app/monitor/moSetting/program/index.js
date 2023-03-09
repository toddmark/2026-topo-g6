import programService from "@/api/monitor/moSetting/program/programService";

export default {
  name: 'program',
  components: {
  },
  computed: {
  },
  activated() {
    this.$refs.table.reloadData();
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [{ name: "name", label: "程序标识", width: 100 },
        { name: "label", label: "程序名称", width: 120, type: "router", router: { name: "programDetail", params: "id" } },
        { name: "type", label: "语言", width: 100 },
        { name: "description", label: "描述", width: 150, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 100 },],
        operation: {
          width: 150,
          actions: [
            { label: "编辑", icon: "account-edit", permission: "program:edit", actionName: "program", act: this.goEdit },
            {
              label: "删除", icon: "account-del", permission: "program:del", actionName: "program", act: this.delProgram, validate: (row, index) => {
                return row.flag == "1";
              }
          }]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
    }

  },
  methods: {
    loadPage(config) {
      programService.queryProgram(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goAdd() {
      this.$toPage({
        name: 'programAdd'
      });
    },
    batchDelProgram() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      for (let i = 0; i < selection.length; i++) {
        if (selection[i].flag == "0") {
          this.$message({
            message: '系统账户不能删除',
            type: 'warning'
          });
          return
        }
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let temp = ""
        for(let o of selection){
          temp += o.id;
          temp +=','
        }
        temp =temp.slice(0,temp.length-1)
        programService.delProgram(temp).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
          } else {
            this.$message({
              message: '删除失败:',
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
    goEdit(row, rowIndex) {
      this.$toPage({
        name: 'programEdit',
        params: {
          id: row.id
        }
      })
    },
    delProgram(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        programService.delProgram(row.id).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
          } else {
            this.$message({
              message: '删除失败:',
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