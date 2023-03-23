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
        columns: [{ name: "name", label: "账户", width: 20, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 10, type: 'template' },
        { name: "mobile", label: "手机号", width: 20 },
        { name: "userName", label: "人员", search: false, width: 10, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "account-edit", permission: "sso:account:edit", act: this.accountEdit }, 
            {
              name: "lock", label: "锁定", icon: "account-lock", permission: "sso:account:edit", act: this.lockUnlockStatus, hide: true, validate: (row, index) => {
                return row.status == "1" && row.id !== this.$store.getters.userInfo.id;;
              }
            },
            {
              name: "unLock", label: "解锁", icon: "account-unlock", permission: "sso:account:edit", act: this.lockUnlockStatus, hide: true, validate: (row, index) => {
                return row.status == "2" && row.id !== this.$store.getters.userInfo.id;;
              }
            },
            { name: "unLock", label: "重置密码", icon: "account-resetpasswd", permission: "sso:account:edit", act: this.visible }
            , {
            name: "del", label: "删除", icon: "account-del", permission: "sso:account:del", act: this.accountDel, validate: (row, index) => {
              return row.flag == "1" && row.id !== this.$store.getters.userInfo.id;
            }
          }],
          width: 150
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],

    }


  },
  created() {
  },
  activated() {
    this.$refs.table.reloadData();
  },
  methods: {
    visible(row, index) {
      this.$confirm('确认重置密码吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('重置密码！')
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
          this.$message.error(res.message);
        }
      })
    },

    lockUnlockStatus(row) {
      this.$confirm(`确认${row.status == 1 ? "锁定" : "解锁"}账户吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        //暂时只有两个状态
        let temp = ''
        if (row.status == "1") 
          temp = "2"
        else temp = "1"
        accountService.accountStatus(row.id, temp).then(res => {
          if (res.status === 200) {
            this.$message({
              message: row.status == 1 ? '锁定成功' : '解锁成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
          } else {
            this.$message({
              message: (row.status == 1 ? '锁定失败：' : '解锁失败：') + res.message,
              type: 'error'
            });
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
        accountService.deleteAccount(this.multipleSelection).then(res => {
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

    accountDel(row) {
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
        accountService.deleteAccount([row.id]).then(res => {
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
    //改变状态颜色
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


    //async confirmPassword(){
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
      // accountService.resetPassword({id: this.form.id, oldPassWord: this.form.oldPassWord, newPassWord: this.form.newPassWord}).then(res => {
      //   if(res.status === 200) {
      //     this.$message({
      //       message: '重置密码成功,还要判断',
      //       type: 'success'
      //     });
      //   } else {
      //     this.$message({
      //       message: '重置失败:'+res.message,
      //       type: 'error'
      //     });
      //   }
      // })
      this.dialogVisible = false
    }

  },
};





