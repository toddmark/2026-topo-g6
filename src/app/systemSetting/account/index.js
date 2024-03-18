import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'account',
  data() {
    return {
      rules: {
        password: [{ required: true }],
        updatePwd: [{ required: true }],
        confirmPwd: [{ required: true }]
      },
      dialogVisible: false,
      dialogId: -1,
      showPwd: false,
      showUpdatePwd: false,
      showConfirmPwd: false,
      form: {
        id: -1,
        password: '',
        updatePwd: '',
        confirmPwd: ''
      },
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "account_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'status') {
            if (row.status == "1") {
              return { color: "#59E443" }
            } else {
              return { color: "#E46043" }
            }
          }
        },
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
        { name: "mobile", label: "手机号", width: 110 },
        { name: "userName", label: "人员", search: false, sortable: false, width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "edit", permission: "sso:account:edit", act: this.accountEdit, validate: (row, index) => {
            return row.status == "1";
          } },
          {
            name: "lock", label: "锁定", icon: "account-lock", permission: "sso:account:edit", act: this.lockUnlockStatus, validate: (row, index, action) => {
              // 如果当前已锁定，那么不需要展示锁定按钮，而应该展示解锁按钮
              if (row.status == "2") {
                action.hide = true;
              }

              const ifSelf = row.id === this.$store.getters.userInfo.id;
              const ifAccountNormal = row.status == "1";
              const ifAdminAccount = row.type === "1";

              if (ifAdminAccount) {
                return false;
              } else {
                return ifAccountNormal && !ifSelf;
              }
            }
          },
          {
            name: "unLock", label: "解锁", icon: "account-unlock", permission: "sso:account:edit", act: this.lockUnlockStatus, validate: (row, index, action) => {
              // 如果当前没有锁定，那么不需要展示解锁按钮，而应该展示锁定按钮
              if (row.status == "1") {
                action.hide = true;
              }
              return row.status == "2" && row.id !== this.$store.getters.userInfo.id;
            }
          },
          { name: "reset", label: "重置密码", icon: "account-resetpasswd", permission: "sso:account:edit", act: this.visible }
            , {
            name: "del", label: "删除", icon: "delete", permission: "sso:account:del", act: this.accountDel, validate: (row, index) => {
              return row.flag == "1" && row.id !== this.$store.getters.userInfo.id;
            }
          }],
          width: 130
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: []
    }
  },
  created() {
  },
  methods: {
    visible(row, index) {
      this.$hiteConfirm('确认重置密码吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        accountService.resetPassword(row.id).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '重置密码成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '重置密码失败:' + res.message,
            //   type: 'error'
            // });
            this.$errorTip('重置密码失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    loadPage(config) {
      accountService.queryAccount(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    lockUnlockStatus(row) {
      this.$hiteConfirm(`确认${row.status == 1 ? "锁定" : "解锁"}账户吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let temp = ''
        if (row.status == "1")
          temp = "2"
        else temp = "1"
        accountService.accountStatus(row.id, temp).then(res => {
          if (res.status === 200) {
            this.$message({
              message: row.status == 1 ? '锁定成功' : '解锁成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: (row.status == 1 ? '锁定失败：' : '解锁失败：') + res.message,
            //   type: 'error'
            // });
            this.$errorTip((row.status == 1 ? '锁定失败：' : '解锁失败：') + res.message);
          }
        })
      })
    },
    accountDelAll() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }

      let ifExistAdmin = false;
      let ifExistSelf = false;

      selection = selection.filter((sel) => {
        // 是否自定义
        const ifCustom = sel.flag == "1";
        // 是否不是当前账号
        const ifNotSelf = sel.id !== this.$store.getters.userInfo.id;

        ifExistAdmin = ifExistAdmin || !ifCustom;
        ifExistSelf = ifExistSelf || !ifNotSelf;

        return ifCustom && ifNotSelf;
      })
      if (selection.length === 0) {
        const messageList = [];

        if (ifExistAdmin) {
          messageList.push('系统账户');
        }

        if (ifExistSelf) {
          messageList.push('当前账户');
        }


        this.$message({
          message: `${messageList.join("或")}，不能进行删除`,
          type: 'warning'
        });
        return
      }

      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        accountService.deleteAccount(this.multipleSelection).then(res => {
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
    accountDel(row) {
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
        accountService.deleteAccount([row.id]).then(res => {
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
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
    accountAdd() {
      return this.$toPage("accountAdd")
    },
    accountEdit(row) {
      return this.$toPage({
        name: "accountEdit",
        params: {
          id: row["id"],
        },
      })
    },
    confirmPassword() {
      this.form.id = this.dialogId
      if (this.form.password == '') {
        this.$message({
          message: '您的原密码输入为空',
          type: 'warning'
        })
        return false
      }
      if (this.form.updatePwd == '') {
        this.$message({
          message: '您的新密码输入为空',
          type: 'warning'
        })
        return false
      }
      if (this.form.confirmPwd == '') {
        this.$message({
          message: '您的确认密码输入为空',
          type: 'warning'
        })
        return false
      }
      if ((this.form.updatePwd + "") != (this.form.confirmPwd + "")) {
        this.$message({
          message: '您的密码不一致，请继续输入',
          type: 'warning'
        })
        return false
      }
      this.dialogVisible = false
    }
  },
};





