import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import { debounce } from "lodash";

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

      //账户selected表      
      currentPageAccount: 1,
      totalCountAccount: 0,
      pageSizesAccount: [15, 30, 50, 100],
      pageSizeAccount: 15,
      tableAccountSelected: [],
      tableConfigAccountSelected: {
        selectMode: "null",
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" }, sortable: false },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status", sortable: false },
        { name: "mobile", label: "手机号", width: 110, sortable: false },
        { name: "userName", label: "人员", width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } }, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }],
        sort: { column: 'updatedTime', order: 'desc' },
      },

      //角色selected表
      tableRoleSelected: [],
      currentPageRole: 1,
      totalCountRole: 0,
      pageSizesRole: [15, 30, 50, 100],
      pageSizeRole: 15,
      tableRoleSelected: [],
      tableConfigRoleSelected: {
        selectMode: "null",
        columns: [{ name: "label", label: "角色", width: 20, sortable: "auto", type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: "auto" },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, sortable: "auto", widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, sortable: "auto", widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },

    }
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    }
  },
  created() {
    this.getData()
  },
  methods: {
    loadPageAccountSelected() {
      accountGroupService.getAccountsByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.tableAccountSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableAccountSelected.push(res.data[i])
          this.totalCountAccount = this.tableAccountSelected.length
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    loadPageRoleSelected() {
      accountGroupService.getRolesByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.tableRoleSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableRoleSelected.push(res.data[i])
          this.totalCountRole = this.tableRoleSelected.length
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },

    getData() {
      accountGroupService.queryAccountGroupById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.loadPageAccountSelected()
      this.loadPageRoleSelected()
    },

    accountGroupBack() {
      this.$toPage({
        name: 'accountGroup'
      }, true)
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
      }, true)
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
      if (status == "1") return "green-column";
      else return "red-column";
    },

  },
};