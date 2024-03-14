import roleService from "@/api/systemSetting/role/roleService";
export default {
  name: 'role',
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "role_change"
        },
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [
            { name: "edit", label: "编辑", icon: "edit", permission: "sso:role:edit", act: this.roleEdit, validate: (row, index) => {
                return row.flag == "1";
              }
            },
            {
              name: "del", label: "删除", icon: "delete", permission: "sso:role:del", act: this.roleDel, validate: (row, index) => {
                return row.flag == "1";
              }
            }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: []
    };
  },
  created() {
  },
  methods: {
    loadPage(config) {
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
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
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        roleService.deleteRole([row.id]).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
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
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        roleService.deleteRole(this.multipleSelection).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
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
    roleAdd() {
      return this.$toPage("roleAdd");
    },
    roleEdit({ id }) {
      return this.$toPage({
        name: "roleEdit",
        params: {
          id
        },
      });
    },
  },
};