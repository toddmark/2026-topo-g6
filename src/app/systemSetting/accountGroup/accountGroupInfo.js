import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
export default {
  name: 'accountGroupInfo',
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        flag: "",
        id: null,
        name: "",
        updatedBy: "",
        updatedTime: ""
      },

      activeName1: ['1', '2'],


      //账户selected表      
      currentPageAccount: 1,
      totalCountAccount: 0,
      pageSizesAccount: [10, 20, 30, 40],
      pageSizeAccount: 10,
      tableAccountSelected: [],
      tableConfigAccountSelected: {
        selectMode: "null",
        columns: [{ name: "name", label: "账户", width: 20, type: "router", router: { name: "accountInfo", params: "id" }, sortable: false },
        { name: "status", label: "状态", width: 10, type: 'template' },
        { name: "mobile", label: "手机号", width: 20, sortable: false },
        { name: "userName", label: "人员", width: 10, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } }, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },

      //角色selected表
      tableRoleSelected: [],
      currentPageRole: 1,
      totalCountRole: 0,
      pageSizesRole: [2, 4, 6, 10],
      pageSizeRole: 10,
      tableRoleSelected: [],
      tableConfigRoleSelected: {
        selectMode: "null",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" }, sortable: false },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },

    }
  },
  created() {
    //会查两遍getdata，但是还是需要！！！！！
    this.getData()
  },
  activated() {
    this.getData()
  },
  methods: {
    loadPageAccountSelected() {
      accountGroupService.getAccountsByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此账户组详细信息成功",
          //   type: 'success',
          // });
          if (res.data == null)
            return false
          this.tableAccountSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableAccountSelected.push(res.data[i])
          this.totalCountAccount = this.tableAccountSelected.length
        } else {
          this.$message.error(res.message);
        }
      })
    },

    loadPageRoleSelected() {
      accountGroupService.getRolesByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此账户组有哪些role成功",
          //   type: 'success',
          // });
          if (res.data == null)
            return false
          this.tableRoleSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableRoleSelected.push(res.data[i])
          this.totalCountRole = this.tableRoleSelected.length
        } else {
          this.$message.error(res.message);
        }
      })
    },

    getData() {
      accountGroupService.queryAccountGroupById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此账户组有哪些account成功",
          //   type: 'success',
          // });
          this.form = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
      this.loadPageAccountSelected()
      this.loadPageRoleSelected()
    },


    accountGroupBack() {
      this.$router.go(-1)
    },
    accountGroupAdd() {
      return this.$toPage("accountGroupAdd");
    },
    accountGroupEdit() {
      return this.$toPage({
        name: "accountGroupEdit",
        params: {
          id: this.$route.params.id,
        },
      })
    },



    handleSizeChangeAccountSelected(val) {
      this.pageSizeAccount = val;
      this.currentPageAccount = 1;
    },
    handleCurrentChangeAccountSelected(val) {
      this.currentPageAccount = val;
    },

    handleSizeChangeRoleSelected(val) {
      this.pageSizeRole = val;
      this.currentPageRole = 1;
    },
    handleCurrentChangeRoleSelected(val) {
      this.currentPageRole = val;
    },

    changeStatusColor(status) {
      if (status == "0") return "green-column";
      else return "red-column";
    },

  },
};