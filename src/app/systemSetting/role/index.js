import roleService from "@/api/systemSetting/role/roleService";
export default {
  name: 'role',
  data() {
    return {


      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" }, sortable: false },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "account-edit", act: this.roleEdit }
            , {
              name: "delete", label: "删除", icon: "account-del", act: this.roleDel, validate: (row, index) => {
                return row.flag == "1";
              }
          }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],

    };
  },
  created() {
  },
  activated() {
    this.$refs.table.reloadData();
  },
  methods: {
    loadPage(config) {
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })

    },

    roleDel(row) {
      if (row.flag == '0') {
        this.$message({
          message: '账户是系统账户，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        roleService.deleteRole([row.id]).then(res => {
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
              message: '删除失败:' + res.message,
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
    //多选删除
    roleDelAll() {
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
        this.multipleSelection = selection.map(item => item.id);
        roleService.deleteRole(this.multipleSelection).then(res => {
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
              message: '删除失败:' + res.message,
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


    //跳转添加角色界面
    roleAdd() {
      return this.$toPage("roleAdd");
    },
    roleEdit({ id }) {
      return this.$toPage({
        name: "roleEdit",
        params: {
          //id: row["id"],
          id
        },
      });
    },
    roleInfo(id) {
      //console.log("进入roleInfo")
      return this.$toPage({
        name: "roleInfo",
        params: {
          id
          //id: row["id"],
        },
      })
    },



  },
};