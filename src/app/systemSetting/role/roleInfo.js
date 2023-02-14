import roleService from "@/api/systemSetting/role/roleService"; 
export default {
  name: 'roleInfo',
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
        selectMode: "null",
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },



    }
  },
  created() {
    this.getData();
  },
  activated() {
    this.getData()
    //this.$refs.tableSelected.reloadData();
  },
  methods: {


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
    roleEdit() {
      return this.$toPage({
        name: "roleEdit",
        params: { id: this.$route.params.id,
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
  },
};