import accountService from "@/api/systemSetting/account/accountService";
//只要提交全局账户数据
export default {
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示
  name: 'account',
  data() {
    return {
      // 总数据!!!!!!放在了store里，使用了vuex
      tableData: [],
      // 默认显示第几页
      currentPage: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCount: 1,
      // 个数选择器（可修改）
      pageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      accountLockStatus: {
        lock: "account-lock",
        unLock: "account-unlock",
      },
      multipleSelection: [],
      //判断是从accountEdit还是accountAdd传回来的数据
      flag :true,
      //判断是不是系统账户
      isSystem :false,
      form: {
        currentPage: 1,
        pageSize: 10
      },
      //检索关键字
      search: '',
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

      tableConfig: {
        selectMode: "multi",
        columns:[{ name: "accountName", label: "账户", width:100, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "phone", label: "手机号", width:100 , sortable:false}, 
          { name: "personnel", label: "人员", width:100, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:100}, 
          { name: "flag", label: "标记", type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}], width:100}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}],
        operation:{
          actions: [{name:"edit", label: "编辑", icon: "account-edit", act: this.accountEdit}
          ,{name:"lock", label: "锁定", icon: "lock", act: this.lock, hide: true, validate:(row, index)=>{
            return row.enable == "2";
          }}
          ,{name:"unLock", label: "解锁", icon: "unLock", act: this.unLock, hide: true, validate:(row, index)=>{
            return row.enable == "2";
          }}
          ,{name:"unLock", label: "重置密码", icon: "unLock", act: this.unLock}
          ,{name:"delete", label: "删除", icon: "account-resetpasswd", act: this.accountDel, validate:(row, index)=>{
            return row.flag == "1";
          }}]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
    

    };
  },
  created() {
    //this.getData();
  },
  methods: {
    loadPage(config){
      
      accountService.queryAccount(config).then(res => {
        if(res.status == 200){
          //this.page = res.data.list;
          this.page = res.data
          this.tableConfig.total = res.data.total;
          //debugger
        }else{
          this.$message.error(res.message);
        }
      })
    }, 
    
    
    lockUnlockStatus(row) {
      accountService.accountStatus([row.id]).then(res => {
      if(res.status === 200) {
        this.$message({
          message: row.enable == 1? '锁定成功': '解锁成功',
          type: 'success',
          onClose: () => {
            this.$refs.table.reloadData();
          }
        });
      } else {
        this.$message({
          message: (row.enable == 1? '锁定失败：': '解锁失败：') + res.message,
          type: 'error'
        });
      }
    })
  },

    
  // async getData() {
  //   console.log("进入getData")
  //   let res = await accountService.queryAccount(this.form);
  //   this.tableData = res.data.list
  //   this.totalCount = res.data.total
  // },
  // // 分页
  // // 每页显示的条数
  // handleSizeChange(val) {
  //   // 改变每页显示的条数
  //   this.pageSize = val;
  //   // 注意：在改变每页显示的条数时，要将页码显示到第一页
  //   this.currentPage = 1;
  //   this.form.currentPage = this.currentPage
  //   this.form.pageSize = this.pageSize
  //   this.getData()

  // },
  // // 显示第几页
  // handleCurrentChange(val) {
  //   // 改变默认的页数
  //   this.currentPage = val;
  //   this.form.currentPage = this.currentPage
  //   this.getData()
  // },
  // getRowKeys(row){
  //   return row["id"]
  // },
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
  // //改变icon锁定图标
  // iconClassChange(row) {
  //   let id = row["id"];
  //   for (let i = 0; i < this.tableData.length; i++) {
  //     if (this.tableData[i].id == id) {
  //       //console.log("查看id", this.tableData[i]);
  //       if (this.tableData[i].status == "正常")
  //         return this.accountLockStatus["lock"];
  //       else return this.accountLockStatus["unLock"];
  //     }
  //   }
  // },
  // //改变状态颜色
  // changeStatusColor(status) {
  //   if (status == "正常") return "green-column";
  //   else return "red-column";
  // },

  // handleSelectionChange(val) {
  //   this.multipleSelection = val;
  //   //console.log("查看集合", this.multipleSelection);
  // },
  // 根据传回去的row来删除
  accountDel(row) {
    if (this.multipleSelection.length != 0) this.accountDelAll();
    else {
    //console.log(row)
    accountService.deleteAccount(row["id"]).then(res => {
      if(res.status === 200) {
        this.$message({
          message: '删除成功',
          type: 'success'
        });
      } else {
        this.$message({
          message: '删除失败:'+res.message,
          type: 'error'
        });
      }
    })
    //加上这三行就可以解决了分页显示删除最后一页时，会显示空
    //let totalPage = Math.ceil((this.totalCount) / this.pageSize)   
    //let currentPage = this.currentPage > totalPage ? totalPage : this.currentPage 
    //this.currentPage = currentPage < 1 ? 1 : currentPage
  }
  },

  //多选删除
  accountDelAll() {
    // multipleSelection代表你之前选择了哪些selection
    const length = this.multipleSelection.length;
    //console.log("看multipleSelection有啥：")
    //console.log(this.multipleSelection)
    this.isSystem = false

      //涉及系统角色就禁止
      for (let i = 0; i < length; i++) {
        if (this.multipleSelection[i].flag == 0 || this.multipleSelection[i].status == "异常"){
          
            this.$alert('涉及系统账户或者被锁定，操作禁止', '涉及系统账户或者被锁定，操作禁止', {
              confirmButtonText: '确定',
              callback: action => {
                this.$message({
                  type: 'info',
                  message: `action: ${ action }`
                });
              }
            });
            this.isSystem = true          
        }
      }
    //遍历multipleSelection获取id
    if (this.isSystem == false && length != 0) {
      const temp = JSON.stringify(this.multipleSelection)
      const ids = []
        for(let i=0;i<this.multipleSelection.length;i++)
          ids.push(this.multipleSelection[i].id)
      accountService.deleteAccount(ids).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })

    }
    this.$refs.multipleTable.clearSelection()

    //加上这三行就可以解决了分页显示删除最后一页时，会显示空
    // let totalPage = Math.ceil((this.totalCount) / this.pageSize)   
    // let currentPage = this.currentPage > totalPage ? totalPage : this.currentPage 
    // this.currentPage = currentPage < 1 ? 1 : currentPage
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
    const id = row["personnelId"]
    return this.$toPage({
      name: "personEdit",
      params: { 
        id
      }
    })
  },
  // async handleQuery() {  
  //   let res = await accountService.accountSearch(this.search)
  //   this.tableData = res.data.list
  //   this.totalCount = res.data.total
  //   this.$refs.multipleTable.clearSelection()
  // },
  // async resetQuery(){
  //   // let form={
  //   //   currentPage: 1,
  //   //   pageSize: 10
  //   // }
  //   //let res = await accountService.queryAccount(form);
  //   let res = await accountService.queryAccount(this.form)
  //   this.tableData = res.data.list
  //   this.totalCount = res.data.total
  //   this.$refs.multipleTable.clearSelection()
  // },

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





