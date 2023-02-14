import roleService from "@/api/systemSetting/role/roleService"; 
import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'roleEdit',
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示


//这里是不能修改account的
  data() {
    return {
      form: {
        role: "",
        flag: "",
        description: "",
        currentPage: 1,
        pageSize: 10
      },

        tableDataAccount: [],
  
        //这个是当前账户选择了什么role角色
        tableDataAccountSelected : [],
  
  
        //这里是存放新增的数据并传回Role界面的
        tableDataBackToRole: {
          id: -1,
          role: "",
          description: "",
          updatedTime: "",
          accountId:[],
          permission:[]
        },
  
        // 默认显示第几页
        currentPage: 1,
        currentPageSelected: 1,

        // 总条数，根据接口获取数据长度(注意：这里不能为空)
        totalCountSelected: 0,
        totalCountAll: 0,
        // 个数选择器（可修改）
        pageSizesSelected: [10, 20, 30, 40],
        pageSizesAll: [10, 20, 30, 40],
        // 默认每页显示的条数（可修改）
        pageSizeSelected: 10,
        pageSize: 10,
  
        multipleSelectionAll: [],
        multipleSelectionSelected: [],
        //检索关键字
        search: "",
        //对话框显示全部role是否显示
        dialogTableVisible: false,
        dialogQRCodeVisible: false,

        activeName1: ['1','2','3'],
        rules : {name: [{ required: true}]}      
    }
  },
  created() {
    this.getData();
  },
  methods: {

    async getData() {
      let res2 = await accountService.queryAccount({currentPage: this.form.currentPage, pageSize: this.form.pageSize});
      this.tableDataAccount = res2.data.list
      this.totalCountAll = res2.data.total
      //向后台查询默认编辑的是哪一个数据
      const id = this.$route.params.id
      //把this.$route.params.id给后台、
      let res3 = await roleService.queryRoleById(id)
      this.form.role = res3.data.role
      this.form.flag = res3.data.flag
      this.form.description = res3.data.description

      for(let i=0;i<res3.data.account.length;i++)
        this.tableDataAccountSelected.push(res3.data.account[i])
      this.totalCountSelected = this.tableDataAccountSelected.length
    },
    async changePage(){
      let res2 = await accountService.queryAccount({currentPage: this.form.currentPage, pageSize: this.form.pageSize});
      this.tableDataAccount = res2.data.list
      this.totalCountAll = res2.data.total
    },
    roleBack() {
      return this.$toPage("role");
    },
    roleAdd() {
      return this.$toPage("roleAdd");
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
    // 每页显示的条数
    handleSizeChangeSelected(val) {
      // 改变每页显示的条数
      this.pageSizeSelected = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPageSelected = 1;
    },
    // 显示第几页
    handleCurrentChangeSelected(val) {
      // 改变默认的页数
      this.currentPageSelected = val;
    },

    // 每页显示的条数
    handleSizeChangeAll(val) {
      this.pageSize = val;
      this.currentPage = 1;
      this.form.currentPage = this.currentPage
      this.form.pageSize = this.pageSize
      this.changePage()
    },
    // 显示第几页
    handleCurrentChangeAll(val) {
      // 改变默认的页数
      this.currentPage = val;
      this.form.currentPage = this.currentPage
      this.changePage()
    },
    handleSelectionChangeAll(val) {
      this.multipleSelectionAll = val;
    },
    handleSelectionChangeSelected(val) {
      this.multipleSelectionSelected = val;
    },
    getRowKeys(row){
      return row["id"]
    },
    //改变状态颜色
    changeStatusColor(status) {
    if (status == "正常") return "green-column";
    else return "red-column";
    },
    //处理弹窗
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then((_) => {
          done();
        })
        .catch((_) => {});
    },
    //删除全部和删除单个分开
    accountDel(row) {
      if (this.multipleSelectionSelected.length != 0) this.accountDelAll();
      else {
        let id = row["id"];
        this.tableDataAccountSelected = this.tableDataAccountSelected.filter((item) => item.id != id);
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空      
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },
    //多选删除
    accountDelAll() {
      const length = this.multipleSelectionSelected.length;
        for (let i = 0; i < length; i++) {
          let id = this.multipleSelectionSelected[i].id;
          this.tableDataAccountSelected = this.tableDataAccountSelected.filter((item) => item.id != id);
          this.totalCountSelected = this.totalCountSelected - 1;
        }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveRole() {
      this.tableDataBackToRole["role"] = this.form.role;
      this.tableDataBackToRole["description"] = this.form.description;
      var time = new Date();
      this.tableDataBackToRole["updatedTime"] = this.$moment(time).format(
        "YYYY-MM-DD HH:mm:ss"
      );
      this.tableDataBackToRole["accountId"] = []
      for(let i=0 ; i<this.tableDataAccountSelected.length ; i++){
        this.tableDataBackToRole["accountId"].push(this.tableDataAccountSelected[i].id)
      }
      this.tableDataBackToRole["permission"] = [];

      //edit的id就是原始的id
      this.tableDataBackToRole["id"] = parseInt(this.$route.params.id)

      //判断为空
      if (
        this.tableDataBackToRole["role"] == ""
      )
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

      
      //判断是否重复要传入后台
      roleService.editRole(this.tableDataBackToRole).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '编辑成功,还要判断是否重复',
            type: 'success'
          });
        } else {
          this.$message({
            message: '编辑失败:'+res.message,
            type: 'error'
          });
        }
      })

      return this.$toPage({
        name: "role",
      },true);

    },

    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleIdList"]
    chooseAccountAll() {


      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      //删除tableDataAccountSelected已有的id
      for(let i = 0; i < this.tableDataAccountSelected.length; i++)
        if(selected.indexOf(this.tableDataAccountSelected[i].id)!=-1)
            selected.splice(selected.findIndex(v => v === this.tableDataAccountSelected[i].id), 1)
      //赋予tableDataAccountSelected值
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if(selected.indexOf(this.multipleSelectionAll[i].id)!=-1)
          this.tableDataAccountSelected.push(this.multipleSelectionAll[i])
      //给pagination用的
      this.totalCountSelected = this.tableDataAccountSelected.length;
      this.dialogTableVisible = false
      this.$refs.multipleTableAll.clearSelection()
    }
  },
};