import accountService from "@/api/systemSetting/account/accountService";
//只要提交全局账户数据
export default {
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示
  name: 'account',
  data() {
    return {

      dialogVisible: false,
      dialogId: -1,

      form1: {
        id: -1,
        oldPassWord: '',
        newPassWord: '',
        confirmPassWord: ''
      },
      rules : {
        oldPassWord: [{ required: true}],
        newPassWord: [{ required: true}],
        confirmPassWord: [{ required: true}]
      },
      showPwd: false,
      showPwd1: false,
      showPwd2: false,

      

      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        operation:{
          actions: [{name:"edit", label: "编辑", icon: "account-edit", act: this.accountEdit}
          ,{name:"lock", label: "锁定", icon: "account-lock", act: this.lockUnlockStatus, hide: true, validate:(row, index)=>{
            return row.status == "0";
          }}
          ,{name:"unLock", label: "解锁", icon: "account-unlock", act: this.lockUnlockStatus, hide: true, validate:(row, index)=>{
            return row.status == "1";
          }}
          ,{name:"unLock", label: "重置密码", icon: "account-resetpasswd", act: this.unLock}
          ,{name:"delete", label: "删除", icon: "account-del", act: this.accountDel, validate:(row, index)=>{
            return row.flag == "1" && row.status == "0";
          }}],
          width: 100
        },
        sort: { column: 'updatedTime',order: 'desc'},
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
    loadPage(config){
      accountService.queryAccount(config).then(res => {
        if(res.status == 200){
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        }else{
          this.$message.error(res.message);
        }
      })

    }, 
       
    lockUnlockStatus(row) {
      if(row.status =="1") row.status ="0" 
      else row.status ="1"
      accountService.accountStatus(row.id,row.status).then(res => {
      if(res.status === 200) {
        this.$message({
          message: row.status == 1? '锁定成功': '解锁成功',
          type: 'success',
          onClose: () => {
            this.$refs.table.reloadData();
          }
        });
      } else {
        this.$message({
          message: (row.status == 1? '锁定失败：': '解锁失败：') + res.message,
          type: 'error'
        });
      }
    })
    }, 

    accountDelAll() {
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
        accountService.deleteAccount(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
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
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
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



  // accountLockContent(row){
  //   if(row["status"] =="异常")
  //     return "解锁"
  //   else
  //     return "锁定"
  // },
  // //锁定账户或者是系统账户，删除按钮自动变浅色。。。样式图暂时没有
  // accountDelType(row){
  //   if(row["status"] =="异常" || row["flag"] == 0)
  //     return "account-deltrans"
  //   else
  //     return "account-del"
  // },

  // //账户锁定
  // //改变状态红色和绿色
  // accountLockorUnlock(row) {
  //   if (this.multipleSelection.length != 0) this.accountLockorUnlockAll(row.status);
  //   else {
  //     accountService.accountStatus({id: row.id, status: row.status}).then(res => {
  //       if(res.status === 200) {
  //         this.$message({
  //           message: '编辑状态成功',
  //           type: 'success'
  //         });
  //       } else {
  //         this.$message({
  //           message: '编辑状态失败:'+res.message,
  //           type: 'error'
  //         });
  //       }
  //     })


  //     let id = row["id"];
  //     for (let i = 0; i < this.tableData.length; i++) {
  //       if (this.tableData[i].id == id) {
  //         if (this.tableData[i].status == "正常") {
  //           this.tableData[i].status = "异常";
  //         } else {
  //           this.tableData[i].status = "正常";
  //         }
  //       }
  //     }


      


  //   }
  //   this.$refs.multipleTable.clearSelection()
  //   //this.$store.commit('modifyTableData', this.tableData)
  // },
  // // 多选解锁或锁定
  // //根据id找tableData中对应的行数，
  // accountLockorUnlockAll(status) {


  //   //前台变化
  //   const length = this.multipleSelection.length;
  //   for (let j = 0; j < length; j++) {
  //     let id = this.multipleSelection[j].id;
  //     for (let i = 0; i < this.tableData.length; i++) {
  //       if (this.tableData[i].id == id && status=="正常") {
  //           this.tableData[i].status = "异常";
  //       }else if(this.tableData[i].id == id && status == "异常"){
  //           this.tableData[i].status = "正常";
  //         }
  //       }
  //     }
    
    
  //   let ids = []
  //   for(let i=0;i<this.multipleSelection.length;i++)
  //     ids.push(this.multipleSelection[i].id)

  //   accountService.accountStatus({ids:ids,status:status}).then(res => {
  //     if(res.status === 200) {
  //       this.$message({
  //         message: '编辑状态成功',
  //         type: 'success'
  //       });
  //     } else {
  //       this.$message({
  //         message: '编辑状态失败:'+res.message,
  //         type: 'error'
  //       });
  //     }
  //   })

    





  //         //this.$store.commit('modifyTableData', this.tableData)

  // },
  // //让del按钮失效
  // changeDisabled(index,row) {
  //   //console.log(row["id"])
  //  for(let i=0;i<this.tableData.length;i++){
  //   if (this.tableData[i].id == row["id"] 
  //   &&this.tableData[i].status == "正常" 
  //   && this.tableData[i].flag == 1){
  //     return false;
  //   }
  //  }
  //  return true;   
  // },

  //改变状态颜色
  changeStatusColor(status) {
    if (status == "0") return "green-column";
    else return "red-column";
  },




  //改用$toPage和param
  accountAdd() {
    return this.$toPage("accountAdd")
    //return this.$toPage("accountAdd", true);   
  },

  //只传递id，其它数据要向后端请求
  accountEdit(row) {
    
    return this.$toPage({
      name: "accountEdit",
      params: { id: row["id"],
      },
    })
  },
  accountInfo(row) {
    //console.log("进入accountInfo")
    return this.$toPage({
      name: "accountInfo",
      params: { id: row["id"],
      },
    })
  },
  personnelInfo(row) {
    const id = row["userId"]
    return this.$toPage({
      name: "personDetail",
      params: { 
        id
      }
    })
  },


  async editPassword(){
    this.form1.id = this.dialogId

    if(this.form1.oldPassWord == ''||this.form1.newPassWord == ''||this.form1.confirmPassWord == '')
    {
      this.$alert('您的输入有为空的部分，请继续输入', '输入为空', {
        confirmButtonText: '确定',
        callback: action => {
          this.$message({
            type: 'info',
            message: `action: ${ action }`
          });
        }
      });
      return false;
    }
    if((this.form1.newPassWord+"") != (this.form1.confirmPassWord+""))
    {
      this.$alert('您的密码不一致，请继续输入', {
        confirmButtonText: '确定',
        callback: action => {
          this.$message({
            type: 'info',
            message: `action: ${ action }`
          });
        }
      });
      return false;
    }
    accountService.resetPassword({id: this.form1.id, oldPassWord: this.form1.oldPassWord, newPassWord: this.form1.newPassWord}).then(res => {
      if(res.status === 200) {
        this.$message({
          message: '重置密码成功,还要判断',
          type: 'success'
        });
      } else {
        this.$message({
          message: '重置失败:'+res.message,
          type: 'error'
        });
      }
    })
    this.dialogVisible = false
  }

},
};





