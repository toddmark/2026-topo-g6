import roleService from "@/api/systemSetting/role/roleService"; 
import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'roleEdit',
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示


//这里是不能修改account的
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        flag: "",
        id: 0,
        label: "",
        name: "",
        updatedBy: "",
        updatedTime: ""
      },

        //这个是当前账户选择了什么role角色
        tableDataAccountSelected : [],

        //这里是存放新增的数据并传回Role界面的
        tableDataBackToRole:   {
          accountIdList: [],
          description: "",
          id: -1,
          label: "",
          name: ""
          //permission:[]
        },
        

  

        currentPageSelected: 1,
        totalCountSelected: 0,
        pageSizesSelected: [10, 20, 30, 40],
        pageSizeSelected: 10,
  
        //对话框显示全部role是否显示
        dialogTableVisible: false,
        activeName1: ['1','2','3'],
        rules : {name: [{ required: true}]},
        
        

        

        multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        operation:{
          actions: [{name:"delete", label: "删除", icon: "account-del", act: this.accountDel}],
          width: 100
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },

      multipleSelectionAll: [],
      tableConfigAll: {
        selectMode: "multi",
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      pageAll: [],


    }
  },
  created() {
    this.getData();
  },
  activated() {
    this.getData()
    //this.$refs.table.reloadData();
  },
  methods: {

    loadPageAll(config){
      accountService.queryAccount(config).then(res => {
        if(res.status == 200){
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        }else{
          this.$message.error(res.message);
        }
      })
    }, 

    getData() {
      roleService.queryRoleById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });
          this.form = res.data ? res.data : {}
          //this.loadPageSelected()
        }else {
          this.$message.error(res.message);
        }
      })
      this.loadPageSelected()
    },

    loadPageSelected() {
      roleService.getAccountsByRoleId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });        
        if(res.data == null)
          return false
          this.tableDataAccountSelected = []
        for(let i=0;i<res.data.length;i++)
          this.tableDataAccountSelected.push(res.data[i])
        this.totalCountSelected = this.tableDataAccountSelected.length

        }else {
          this.$message.error(res.message);
        }
      })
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
      const id = row["userId"]
      return this.$toPage({
        name: "personDetail",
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
    //改变状态颜色
    changeStatusColor(status) {
    if (status == "0") return "green-column";
    else return "red-column";
    },



    //删除全部和删除单个分开
    accountDel(row) {

      let id = row["id"];
      this.tableDataAccountSelected = this.tableDataAccountSelected.filter((item) => item.id != id);
      this.totalCountSelected = this.totalCountSelected - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空      
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)   
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected 
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },
    //多选删除
    accountDelAll() {
      this.multipleSelectionSelected = []
      let selectionSelected = this.$refs.tableSelected.getSelection()
      this.multipleSelectionSelected = selectionSelected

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
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveRole() {
      if(this.form.label == "")
        this.form.label = this.form.name
      this.tableDataBackToRole["id"] = this.$route.params.id 
      //this.tableDataBackToRole["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToRole["name"] = this.form.name;
      this.tableDataBackToRole["label"] = this.form.label;
      this.tableDataBackToRole["description"] = this.form.description;
      this.tableDataBackToRole["accountIdList"] = []
      for(let i=0 ; i<this.tableDataAccountSelected.length ; i++){
        this.tableDataBackToRole["accountIdList"].push(this.tableDataAccountSelected[i].id)
      }
      //this.tableDataBackToRole["permission"] = [];      

      
      //判断是否重复要传入后台
      roleService.editRole(this.tableDataBackToRole).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '编辑成功,还要判断是否重复',
            type: 'success',
            onClose: () => {
              // this.$router.go(-1)
              this.$toPage({name: "role",},true)
            }
          });
        } else{
          this.$message.error(res.message);
        }
      })

    },

    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleIdList"]
    chooseAccountAll() {

      this.multipleSelectionAll = []
      let selectionAll = this.$refs.tableAll.getSelection()
      this.multipleSelectionAll = selectionAll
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
      //this.$refs.multipleTableAll.clearSelection()
    }
  },
};