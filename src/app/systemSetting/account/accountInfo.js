import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'accountInfo',
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        ding: "",
        email: "",
        flag: "",
        id: -1,
        mobile: "",
        name: "",
        status: "",
        updatedBy: "",
        updatedTime: "",
        userId: -1,
        userName: "",
        wechat: ""
      },

      
      //这个是当前accountName选择了什么role角色
      tableDataRoleSelected : [],

      currentPageSelected: 1,     
      totalCountSelected: 0,
      pageSizesSelected: [2, 4, 8, 30],
      pageSizeSelected: 8,

      multipleSelectionAll: [],



      weiXin: false,
      dingDing: false,
      activeName1: ['1','2'],



      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "null",
        columns:[{ name: "label", label: "角色", width:20, type:"router", router: {name: "roleInfo", params: "id"} , sortable:false},
          { name: "description", label: "描述", width:20 , sortable:false}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },      

    }
  },
  created() {
    this.getData()   
  },
  activated() {
    this.getData()
    //this.$refs.table.reloadData();
  },
  methods: {
    getData() {
      accountService.queryAccountById(this.$route.params.id).then(res => {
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
      accountService.getRolesByAccountId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });        
        if(res.data == null)
          return false
          this.tableDataRoleSelected = []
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
    accountEdit() {
      return this.$toPage({
        name: "accountEdit",
        params: { id: this.$route.params.id,
        },
      })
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

  },
};