import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'accountAdd',
  data() {
    return {
      form: {
        account: "",
        mobile: "",
        AssociatedPersonnel: "",
        description: "",
        email:"",
        currentPage: 1,
        pageSize: 4
      },

      //这里的tabledata是后台传来的某一页的数据
      tableData: [],

      //这个是当前账户选择了什么role角色
      tableDataRoleSelected : [],

      //这里是存放新增的数据用来判断是否为空并传回后台
      tableDataBackToAccount: {
        id: -1,
        accountName: "",
        mobile: "",
        personnel: "",
        updatedTime: "",
        roleIdList: [],
        email:"",
        description:""
      },

      // 默认显示第几页
      currentPage: 1,
      currentPageSelected: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCountSelected: 0,
      totalCountAll: 0,
      // 个数选择器（可修改）
      pageSizesSelected: [2, 4, 8, 30],
      pageSizesAll: [2, 4, 8, 30],
      // 默认每页显示的条数（可修改）
      pageSizeSelected: 8,
      pageSize: 8,

      multipleSelectionAll: [],
      multipleSelectionSelected: [],
      //检索关键字
      search: "",
      //对话框显示全部role是否显示
      dialogTableVisible: false,
      dialogQRCodeVisible: false,
      weiXin: false,
      dingDing: false,
      activeName1: ['1','2'],
      rules : {
        name: [{ required: true},
          // { min: 3, max: 5, message: '长度在 3 到 5 个字符', trigger: 'blur' }
        ],
        mobile: [
          { required: true, message: "手机号不能为空", trigger: "blur" },
          { min: 11, message: "手机号要为11位", trigger: "blur" },
          { type:'number',message: "手机号需为数字", trigger: "blur"}
        ]
      }
    }  
  },
  created() {
    this.getData()
  },
  methods: {
    async getData() {
      let res2 = await roleService.queryRole(this.form);
      this.tableData = res2.data.list
      this.totalCountAll = res2.data.total
    },
    accountBack() {
      return this.$toPage("account");
    },
    roleInfo(row) {
      //console.log("进入roleInfo")
      return this.$toPage({
        name: "roleInfo",
        params: { id: row["id"],
        },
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
    handleSelectionChangeSelected(val) {
      this.multipleSelectionSelected = val;
    },
    // 每页显示的条数
    handleSizeChangeAll(val) {
      // 改变每页显示的条数
      this.pageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPage = 1;
      this.form.currentPage = this.currentPage
      this.form.pageSize = this.pageSize
      this.getData()
    },
    // 显示第几页
    handleCurrentChangeAll(val) {
      // 改变默认的页数
      this.currentPage = val;
      this.form.currentPage = this.currentPage
      this.getData()
    },
    handleSelectionChangeAll(val) {
      this.multipleSelectionAll = val;
    },
    getRowKeys(row){
      return row["id"]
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
    roleDel(row) {
      if (this.multipleSelectionSelected.length != 0) this.roleDelAll();
      else {
        let id = row["id"];
        // 使用过滤器筛选出id不等于要删除的数据的所有对象，并将其重新赋值给list数组
        this.tableDataRoleSelected = this.tableDataRoleSelected.filter((item) => item.id != id);
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },
    //多选删除
    roleDelAll() {
      // multipleSelect代表你之前选择了哪些selection
      const length = this.multipleSelectionSelected.length;
      //遍历multipleSelect获取id
        for (let i = 0; i < length; i++) {
          //this.multipleSelect[i].id为将要删除的对象的id
          let id = this.multipleSelectionSelected[i].id;
          // 使用过滤器筛选出id不等于要删除的数据的所有对象，并将其重新赋值给list数组
          this.tableDataRoleSelected = this.tableDataRoleSelected.filter((item) => item.id != id);
          this.totalCountSelected = this.totalCountSelected - 1;
        }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveAccount() {
      this.tableDataBackToAccount["accountName"] = this.form.account;
      this.tableDataBackToAccount["mobile"] = ""+this.form.mobile;
      this.tableDataBackToAccount["personnel"] = this.form.AssociatedPersonnel;
      var time = new Date();
      this.tableDataBackToAccount["updatedTime"] = this.$moment(time).format(
        "YYYY-MM-DD HH:mm:ss"
      );

      this.tableDataBackToAccount["description"] = this.form.description;
      
      //后台决定id
      this.tableDataBackToAccount["id"] = -1;
      this.tableDataBackToAccount["email"] = this.form.email;
      
      this.tableDataBackToAccount["roleIdList"] = []
      for(let i=0 ; i<this.tableDataRoleSelected.length ; i++){
        this.tableDataBackToAccount["roleIdList"].push(this.tableDataRoleSelected[i].id)
      }


      //判断为空
      if (
        this.tableDataBackToAccount["roleIdList"].length == 0 ||
        this.tableDataBackToAccount["accountName"] == "" ||
        this.tableDataBackToAccount["mobile"] == ""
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
        var numReg = /^[0-9]+$/
        var numRe = new RegExp(numReg)
      if ( this.tableDataBackToAccount["mobile"].length != 11 || !numRe.test(this.tableDataBackToAccount["mobile"]))
        {
          this.$alert('您的手机号输入格式错误', '手机号错误', {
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
      accountService.addAccount(this.tableDataBackToAccount).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '添加成功,还要判断是否重复',
            type: 'success'
          });
        } else {
          this.$message({
            message: '添加失败:'+res.message,
            type: 'error'
          });
        }
      })

      return this.$toPage({
        name: "account"
      },true);

    },


    //！！只能用id判断是否重复，分页不同传过来的数据不一样
    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleIdList"]
    chooseRoleAll() {
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      //删除tableDataRoleSelected已有的id
      for(let i = 0; i < this.tableDataRoleSelected.length; i++)
        if(selected.indexOf(this.tableDataRoleSelected[i].id)!=-1)
            selected.splice(selected.findIndex(v => v === this.tableDataRoleSelected[i].id), 1)
      //赋予tableDataRoleSelected值
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if(selected.indexOf(this.multipleSelectionAll[i].id)!=-1)
          this.tableDataRoleSelected.push(this.multipleSelectionAll[i])
      //给pagination用的
      this.totalCountSelected = this.tableDataRoleSelected.length;
      this.dialogTableVisible = false
      this.$refs.multipleTableAll.clearSelection()
    },
  },
};