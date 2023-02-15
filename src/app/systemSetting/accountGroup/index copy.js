import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
export default {
  name: 'accountGroup',
  data() {
    return {

      tableDataAccountGroup: [],

      // 默认显示第几页
      currentPage: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCount: 1,
      // 个数选择器（可修改）
      pageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      multipleSelection: [],
      //检索关键字
      search: '',
      //判断是从tableDataAccountGroupEdit还是tableDataAccountGroupAdd传回来的数据
      flag :true,
      //判断是不是系统账户
      isSystem :false,
      form: {
        currentPage: 1,
        pageSize: 10
      }
    };
  },
  created() {
    this.getData();
  },
  methods: {

    async getData() {
      let res = await accountGroupService.queryAccountGroup(this.form);
      this.tableDataAccountGroup = res.data.list
      this.totalCount = res.data.total
    },
    // 每页显示的条数
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
      this.form.currentPage = this.currentPage
      this.form.pageSize = this.pageSize
      this.getData()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.currentPage = val;
      this.form.currentPage = this.currentPage
      this.getData()
    },
    getRowKeys(row){
      return row["id"]
    },
    //锁定账户或者是系统账户，删除按钮自动变浅色。。。样式图暂时没有
  accountDelType(row){
    if(row["flag"] == "系统")
      return "account-deltrans"
    else
      return "account-del"
  },

    //让del按钮失效
  changeDisabled(index,row) {
    //console.log(row["id"])
   for(let i=0;i<this.tableDataAccountGroup.length;i++){
    if (this.tableDataAccountGroup[i].id == row["id"] 
    && this.tableDataAccountGroup[i].flag == "自定义"){
      return false;
    }
   }
   return true;   
  },
  handleSelectionChange(val) {
      this.multipleSelection = val;
      //console.log("查看集合", this.multipleSelection);
    },
    //删除全部和删除单个分开
    accountGroupDel(row) {
      if (this.multipleSelection.length != 0) this.accountGroupDelAll();
      else {
    accountGroupService.deleteAccountGroup(row["id"]).then(res => {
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
    accountGroupDelAll() {
      // multipleSelection代表你之前选择了哪些selection
      const length = this.multipleSelection.length;
      this.isSystem = false

      //涉及系统角色就禁止
      for (let i = 0; i < length; i++) {
        if (this.multipleSelection[i].flag == "系统"){
          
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
      accountGroupService.deleteAccountGroup(ids).then(res => {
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
        params: { id: row["id"],
        },
      });
    },
    accountGroupInfo(row) {
      //console.log("进入accountGroupInfo")
      return this.$toPage({
        name: "accountGroupInfo",
        params: { id: row["id"],
        },
      })
    },

    //处理弹窗
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then((_) => {
          done();
        })
        .catch((_) => {});
    },

    async handleQuery() {  
      let res = await accountGroupService.accountGroupSearch(this.search)
      this.tableDataAccountGroup = res.data.list
      this.totalCount = res.data.total
      this.$refs.multipleTable.clearSelection()
    },

    async resetQuery(){
      let res = await accountGroupService.queryAccountGroup(this.form);
      this.tableDataAccountGroup = res.data.list
      this.totalCount = res.data.total
      this.$refs.multipleTable.clearSelection()
    },


  },
};