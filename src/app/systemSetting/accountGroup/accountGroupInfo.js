import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
export default {
  name: 'accountGroupEdit',
  data() {
    return {
      form: {
        accountGroup: "",
        description: "",
        flag:"",
      },
        tableDataAccountSelected : [],

        currentPageSelected: 1,
        totalCountSelected: 0,
        pageSizesSelected: [10, 20, 30, 40],
        pageSizeSelected: 10,
        multipleSelectionSelected: [],


        tableDataRoleSelected : [],
        currentPageSelected2: 1,
        totalCountSelected2: 0,
        pageSizesSelected2: [2,4,6,10],
        pageSizeSelected2: 10,
        multipleSelectionSelected2: [],


        activeName1: ['1','2'],
    }
  },
  created() {
    this.getData();
  },
  methods: {

    async getData() {
      const id = this.$route.params.id
      //把this.$route.params.id给后台、
      let res3 = await accountGroupService.queryAccountGroupById(id);
      this.form.accountGroup = res3.data.groupName
      this.form.flag = res3.data.flag
      this.form.description = res3.data.description

      for(let i=0;i<res3.data.account.length;i++)
        this.tableDataAccountSelected.push(res3.data.account[i])
      this.totalCountSelected = this.tableDataAccountSelected.length

      for(let i=0;i<res3.data.role.length;i++)
        this.tableDataRoleSelected.push(res3.data.role[i])
      this.totalCountSelected2 = this.tableDataRoleSelected.length
    },
    accountGroupBack() {
      return this.$toPage("accountGroup");
    },
    accountGroupAdd() {     
      return this.$toPage("accountGroupAdd");  
    },
    accountGroupEdit() {
        return this.$toPage({
          name: "accountGroupEdit",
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
      roleInfo(row) {
        //console.log("进入roleInfo")
        return this.$toPage({
          name: "roleInfo",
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
    handleSizeChangeSelected(val) {
      this.pageSizeSelected = val;
      this.currentPageSelected = 1;
    },
    handleCurrentChangeSelected(val) {
      this.currentPageSelected = val;
    },
    handleSelectionChangeSelected(val) {
      this.multipleSelectionSelected = val;
    },
    //改变状态颜色
    changeStatusColor(status) {
    if (status == "正常") return "green-column";
    else return "red-column";
    },


    // 每页显示的条数
    handleSizeChangeSelected2(val) {
      // 改变每页显示的条数
      this.pageSizeSelected2 = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPageSelected2 = 1;
    },
    // 显示第几页
    handleCurrentChangeSelected2(val) {
      // 改变默认的页数
      this.currentPageSelected2 = val;
    },
    handleSelectionChangeSelected2(val) {
      this.multipleSelectionSelected2 = val;
    },




  },
};