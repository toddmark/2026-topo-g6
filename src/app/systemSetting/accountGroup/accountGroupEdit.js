import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import accountService from "@/api/systemSetting/account/accountService";
import roleService from "@/api/systemSetting/role/roleService";
import { debounce } from "lodash";
export default {
  name: 'accountGroupEdit',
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

      tableDataBackToAccountGroup: {
        accountIdList: null,
        description: null,
        id: null,
        name: null,
        flag: null,
        roleIdList: null
      },
      showAccountWarning: false,
      rules: {
        name: [{ required: true, message: '不能为空', trigger: 'blur'  }]
      },

      //账户selected表      
      currentPageAccount: 1,
      totalCountAccount: 0,
      pageSizesAccount: [15, 30, 50, 100],
      pageSizeAccount: 15,
      tableAccountSelected: [],
      multipleSelectionAccountSelected: [],
      tableConfigAccountSelected: {
        selectMode: "multi",
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" }, sortable: false },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status", sortable: false },
        { name: "mobile", label: "手机号", width: 110, sortable: false },
        { name: "userName", label: "人员", width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } }, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.accountDel }],
          width: 60
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },

      //账户all表
      multipleSelectionAccountAll: [],
      tableConfigAccountAll: {
        selectMode: "multi",
        isSelect: (row) => {
          const ifSelected = this.selectedAccountMap[row.id];
          return ifSelected;
        },
        selectable: (row) => {
          const ifSelected = this.selectedAccountMap[row.id];
          const selectable = !ifSelected;
          
          return selectable;
        },
        refresh: {
          topics: "account_change"
        },
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
        { name: "mobile", label: "手机号", width: 110 },
        { name: "userName", label: "人员", search: false, width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pageAccountAll: [],
      dialogAccountVisible: false,

      //角色selected表
      tableRoleSelected: [],
      currentPageRole: 1,
      totalCountRole: 0,
      pageSizesRole: [15, 30, 50, 100],
      pageSizeRole: 15,
      tableRoleSelected: [],
      multipleSelectionRoleSelected: [],
      tableConfigRoleSelected: {
        selectMode: "multi",
        columns: [{ name: "label", label: "角色", width: 20, sortable: "auto", type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: "auto" },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, sortable: "auto", widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, sortable: "auto", widthFixed: true }],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.roleDel }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },

      //角色all表
      multipleSelectionRoleAll: [],
      tableConfigRoleAll: {
        selectMode: "multi",
        isSelect: (row) => {
          const ifSelected = this.selectedRoleMap[row.id];
          return ifSelected;
        },
        selectable: (row) => {
          const ifSelected = this.selectedRoleMap[row.id];
          const selectable = !ifSelected;
          
          return selectable;
        },
        refresh: {
          topics: "role_change"
        },
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pageRoleAll: [],
      dialogRoleVisible: false,
    }
  },
  computed: {
    selectedAccountMap() {
      return this.tableAccountSelected.reduce((selectedAccountMap, selectedAccount) => {
        const { id } = selectedAccount;

        selectedAccountMap[id] = true;

        return selectedAccountMap;
      }, {});
    },
    selectedRoleMap() {
      return this.tableRoleSelected.reduce((selectedRoleMap, selectedRole) => {
        const { id } = selectedRole;

        selectedRoleMap[id] = true;

        return selectedRoleMap;
      }, {});
    },
  },
  watch: {
    totalCountAccount: {
      handler() {
        this.changeShowAccountWarning();
      }
    },
    totalCountRole: {
      handler() {
        this.changeShowAccountWarning();
      }
    },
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
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'tableAccountSelected', 'tableRoleSelected'] )
      })
    })
  },
  methods: {
    loadPageAccountAll(config) {
      accountService.queryAccount(config).then(res => {
        if (res.status == 200) {
          this.pageAccountAll = res.data.rows
          this.tableConfigAccountAll.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    loadPageRoleAll(config) {
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.pageRoleAll = res.data.rows
          this.tableConfigRoleAll.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    loadPageAccountSelected() {
      return accountGroupService.getAccountsByGroupId(this.$route.params.id).then(res => {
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
      return accountGroupService.getRolesByGroupId(this.$route.params.id).then(res => {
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
      return new Promise((resolve, reject) => {
        const p1 = accountGroupService.queryAccountGroupById(this.$route.params.id).then(res => {
          if (res.status === 200) {
            this.form = res.data ? res.data : {}
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
        const p2 = this.loadPageAccountSelected()
        const p3 = this.loadPageRoleSelected()
        Promise.allSettled([p1, p2, p3]).then(resolve, reject)
      })
    },

    accountGroupBack() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'accountGroup'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'accountGroup'
        }, true)
      }
    },
    accountGroupAdd() {
      return this.$toPage("accountGroupAdd");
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

    accountDel(row) {
      let id = row["id"];
      this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
      this.totalCountAccount = this.totalCountAccount - 1;
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
    },
    accountDelAll() {
      this.multipleSelectionAccountSelected = []
      let selectionSelected = this.$refs.tableAccountSelected.getSelection()
      this.multipleSelectionAccountSelected = selectionSelected
      const length = this.multipleSelectionAccountSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionAccountSelected[i].id;
        this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
        this.totalCountAccount = this.totalCountAccount - 1;
      }
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
    },
    roleDel(row) {
      let id = row["id"];
      this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
      this.totalCountRole = this.totalCountRole - 1;
      let totalPage = Math.ceil((this.totalCountRole) / this.pageSizeRole)
      let currentPage = this.currentPageRole > totalPage ? totalPage : this.currentPageRole
      this.currentPageRole = currentPage < 1 ? 1 : currentPage
    },
    roleDelAll() {
      this.multipleSelectionRoleSelected = []
      let selectionSelected = this.$refs.tableRoleSelected.getSelection()
      this.multipleSelectionRoleSelected = selectionSelected
      const length = this.multipleSelectionRoleSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionRoleSelected[i].id;
        this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountRole = this.totalCountRole - 1;
      }
      let totalPage = Math.ceil((this.totalCountRole) / this.pageSizeRole)
      let currentPage = this.currentPageRole > totalPage ? totalPage : this.currentPageRole
      this.currentPageRole = currentPage < 1 ? 1 : currentPage
    },

    chooseAccountAll() {
      this.multipleSelectionAccountAll = []
      let selectionAll = this.$refs.tableAccountAll.getSelection()
      this.multipleSelectionAccountAll = selectionAll
      let selected = []
      for (let i = 0; i < this.multipleSelectionAccountAll.length; i++)
        selected.push(this.multipleSelectionAccountAll[i].id)
      for (let i = 0; i < this.tableAccountSelected.length; i++)
        if (selected.indexOf(this.tableAccountSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableAccountSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionAccountAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAccountAll[i].id) != -1)
          this.tableAccountSelected.push(this.multipleSelectionAccountAll[i])
      this.totalCountAccount = this.tableAccountSelected.length;
      this.dialogAccountVisible = false
    },

    chooseRoleAll() {
      this.multipleSelectionRoleAll = []
      let selectionAll = this.$refs.tableRoleAll.getSelection()
      this.multipleSelectionRoleAll = selectionAll
      let selected = []
      for (let i = 0; i < this.multipleSelectionRoleAll.length; i++)
        selected.push(this.multipleSelectionRoleAll[i].id)
      for (let i = 0; i < this.tableRoleSelected.length; i++)
        if (selected.indexOf(this.tableRoleSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableRoleSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionRoleAll.length; i++)
        if (selected.indexOf(this.multipleSelectionRoleAll[i].id) != -1)
          this.tableRoleSelected.push(this.multipleSelectionRoleAll[i])
      this.totalCountRole = this.tableRoleSelected.length;
      this.dialogRoleVisible = false
    },

    // 更新账户信息提示是否显示
    changeShowAccountWarning () {
      this.showAccountWarning = this.totalCountAccount === 0 && this.totalCountRole === 0;
    },

    saveAccountGroup() {
      this.tableDataBackToAccountGroup["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToAccountGroup["name"] = this.form.name;
      this.tableDataBackToAccountGroup["flag"] = this.form.flag;
      this.tableDataBackToAccountGroup["description"] = this.form.description;

      this.tableDataBackToAccountGroup["accountIdList"] = []
      for (let i = 0; i < this.tableAccountSelected.length; i++) {
        this.tableDataBackToAccountGroup["accountIdList"].push(this.tableAccountSelected[i].id)
      }
      this.tableDataBackToAccountGroup["roleIdList"] = []
      for (let i = 0; i < this.tableRoleSelected.length; i++) {
        this.tableDataBackToAccountGroup["roleIdList"].push(this.tableRoleSelected[i].id)
      }

      this.$refs.form.validate((valid) => {
        if (!valid) return;

        if (this.tableDataBackToAccountGroup["accountIdList"].length == 0
          && this.tableDataBackToAccountGroup["roleIdList"].length == 0) {
          this.showAccountWarning = true;
          return false;
        }

        accountGroupService.editAccountGroup(this.tableDataBackToAccountGroup).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '编辑成功',
              type: 'success'
            })
            // this.$toPage({ name: "accountGroup", }, true);
            this.getData().then(() => {
              this.$nextTick(() => {
                this.unsave = false
              })
            })
          } else {
            // this.$message.error(res.message)
            this.$errorTip(res.message)
          }
        })
      })

      
    },
  },
};