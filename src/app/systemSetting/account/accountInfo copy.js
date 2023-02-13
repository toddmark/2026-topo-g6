import accountService from "@/api/systemSetting/account/accountService";
export default {
  name: 'accountEdit',
  data() {
    return {
      form: {
        account: "",
        mobile: "",
        AssociatedPersonnel: "",
        description: "",
        email:"",
        flag:"",
        status:""
      },

      tableDataRoleSelected : [],

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [2, 4, 8, 30],
      pageSizeSelected: 8,
      multipleSelectionSelected: [],
      //检索关键字
      search: "",

      weiXin: false,
      dingDing: false,
      activeName1: ['1','2'],

    }
  },
  created() {
    this.getData();   
  },
  methods: {
    async getData() {
      const id = this.$route.params.id
      //把this.$route.params.id给后台
      let res3 = await accountService.queryAccountById(id);
      this.form.account = res3.data.accountName
      this.form.mobile = res3.data.mobile
      this.form.AssociatedPersonnel = res3.data.personnel
      this.form.flag = res3.data.flag
      this.form.status = res3.data.status
      this.form.description = res3.data.description
      this.form.email = res3.data.email     

      for(let i=0;i<res3.data.role.length;i++)
        this.tableDataRoleSelected.push(res3.data.role[i])
      this.totalCountSelected = this.tableDataRoleSelected.length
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
    accountEdit() {
        return this.$toPage({
          name: "accountEdit",
          params: { id: this.$route.params.id,
          },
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







  },
};