import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'accountEdit',
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        ding: "",
        email: "",
        flag: "",
        id: 0,
        mobile: "",
        name: "",
        status: "",
        updatedBy: "",
        updatedTime: "",
        userId: 0,
        wechat: ""
      },

      
      //这个是当前accountName选择了什么role角色
      tableDataRoleSelected : [],

      //这里是存放编辑的数据并传回Account界面的

      tableDataBackToAccount:
      {
        description: "",
        ding: "",
        email: "",
        id: 0,
        mobile: "",
        name: "",
        roleIdList: [],
        status: "",
        userId: 0,
        wechat: ""
      },
      currentPageSelected: 1,     
      totalCountSelected: 0,
      pageSizesSelected: [2, 4, 8, 30],
      pageSizeSelected: 8,

      multipleSelectionAll: [],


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
      },



      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        columns:[{ name: "label", label: "角色", width:20, type:"router", router: {name: "roleInfo", params: "id"} , sortable:false},
          { name: "description", label: "描述", width:20 , sortable:false}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        operation:{
          actions: [{name:"delete", label: "删除", icon: "account-del", act: this.roleDel}],
          width: 100
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],

      multipleSelectionAll: [],
      tableConfigAll: {
        selectMode: "multi",
        columns:[{ name: "label", label: "角色", width:20, type:"router", router: {name: "roleInfo", params: "id"} , sortable:false},
          { name: "description", label: "描述", width:20 , sortable:false}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      pageAll: [],

    }
  },
  created() {
    this.getData()   
  },
  methods: {
    loadPageAll(config){
      roleService.queryRole(config).then(res => {
        if(res.status == 200){
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        }else{
          this.$message.error(res.message);
        }
      })
    }, 
    getData() {

      accountService.queryAccountById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });
          this.form = res.data ? res.data : {}
        }else {
          this.$message.error(res.message);
        }
      })
      accountService.getRolesByAccountId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });

        for(let i=0;i<res.data.length;i++)
          this.tableDataRoleSelected.push(res.data[i])
        this.totalCountSelected = this.tableDataRoleSelected.length

        }else {
          this.$message.error(res.message);
        }
      })
    },


    accountBack() {
      return this.$toPage("account");
    },
    accountAdd() {
      return this.$toPage("accountAdd");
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
      //let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      //let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      //this.currentPageSelected = currentPage < 1 ? 1 : currentPage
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
      //let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      //let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      //this.currentPageSelected = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },

    //保存账号信息并跳转Account界面并传数据过去
    //暂时就id不能变！！！！！！！！！！！！！！！！
    saveAccount() {

      this.tableDataBackToAccount["name"] = this.form.name;
      this.tableDataBackToAccount["mobile"] = ""+this.form.mobile;
      this.tableDataBackToAccount["userId"] = this.form.userId;
      this.tableDataBackToAccount["ding"] = this.form.ding;
      this.tableDataBackToAccount["wechat"] = this.form.wechat;

      //edit的id就是原始的id
      this.tableDataBackToAccount["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToAccount["email"] = this.form.email;
      this.tableDataBackToAccount["description"] = this.form.description;
      this.tableDataBackToAccount["status"] = this.form.status;

      this.tableDataBackToAccount["roleIdList"] = []
      for(let i=0 ; i<this.tableDataRoleSelected.length ; i++){
        this.tableDataBackToAccount["roleIdList"].push(this.tableDataRoleSelected[i].id)
      }
    
      //判断为空
      if (
        this.tableDataBackToAccount["roleIdList"].length == 0 ||
        this.tableDataBackToAccount["name"] == "" ||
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
      accountService.editAccount(this.tableDataBackToAccount).then(res => {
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
        name: "account",
      },true);

    },

    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleId"]
    chooseRoleAll() {
      console.log("执行一次chooseRoleAll")
      let selectionAll = this.$refs.tableAll.getSelection();
      this.multipleSelectionAll = selectionAll.map(item => item.id);
      // let selectionSelected = this.$refs.tableSelected.getSelection();
      // this.multipleSelectionSelected = selectionSelected.map(item => item.id);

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