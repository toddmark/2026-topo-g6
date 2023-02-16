import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
export default {
  name: 'accountGroup',
  data() {
    return {

      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        columns: [{ name: "name", label: "账户组", width: 20, type: "router", router: { name: "accountGroupInfo", params: "id" }, sortable: false },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "account-edit", act: this.accountGroupEdit }
            , {
              name: "delete", label: "删除", icon: "account-del", act: this.accountGroupDel, validate: (row, index) => {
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
      accountGroupService.queryAccountGroup(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    //删除全部和删除单个分开
    accountGroupDel(row) {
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
        accountGroupService.deleteAccountGroup([row.id]).then(res => {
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
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      //let totalPage = Math.ceil((this.totalCount) / this.pageSize)   
      //let currentPage = this.currentPage > totalPage ? totalPage : this.currentPage 
      //this.currentPage = currentPage < 1 ? 1 : currentPage

    },
    //多选删除
    accountGroupDelAll() {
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
            message: '系统账户组不能删除',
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
        accountGroupService.deleteAccountGroup(this.multipleSelection).then(res => {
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
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      //let totalPage = Math.ceil((this.totalCount) / this.pageSize)   
      //let currentPage = this.currentPage > totalPage ? totalPage : this.currentPage 
      //this.currentPage = currentPage < 1 ? 1 : currentPage
    },
    //跳转添加角色界面
    accountGroupAdd() {
      return this.$toPage("accountGroupAdd");
    },
    accountGroupEdit(row) {
      return this.$toPage({
        name: "accountGroupEdit",
        params: {
          id: row["id"],
        },
      });
    },
    accountGroupInfo(row) {
      return this.$toPage({
        name: "accountGroupInfo",
        params: {
          id: row["id"],
        },
      })
    },




  },
};