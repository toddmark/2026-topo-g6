import roleService from "@/api/systemSetting/role/roleService"; 
export default {
  name: 'roleEdit',
  data() {
    return {
      form: {
        role: "",
        flag: "",
        description: "",
      },
  
        tableDataAccountSelected : [], 

        currentPageSelected: 1,
        totalCountSelected: 0,
        pageSizesSelected: [10, 20, 30, 40],
        pageSizeSelected: 10,
        multipleSelectionSelected: [],
        //检索关键字
        search: "",


        activeName1: ['1','2','3'],
    }
  },
  created() {
    this.getData();
  },
  methods: {

    async getData() {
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




  },
};