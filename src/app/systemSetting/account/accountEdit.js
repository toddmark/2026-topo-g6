import { debounce } from "lodash";
import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
import personService from "@/api/systemSetting/person/personService";
import { isSelectedRolesChange } from "./utils/index";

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
        bindIpAddress: "",
        flag: "",
        id: null,
        mobile: "",
        name: "",
        status: "",
        updatedBy: "",
        updatedTime: "",
        userId: null,
        userName: "",
        wechat: "",
        role: "",
        tableRoleSelected: [],
      },

      originalTableRoleSelected: [],

      tableDataBackToAccount:
      {
        description: null,
        ding: null,
        email: null,
        bindIpAddress: null,
        flag: null,
        id: null,
        mobile: null,
        name: null,
        roleIdList: null,
        status: null,
        userId: null,
        wechat: null
      },

      dialogQRCodeVisible: false,
      weiXin: false,
      dingDing: false,
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" },
        ],
        mobile: [
          { min: 11, message: "不能为空", trigger: "blur" },
          {
            pattern: /^1[3-9][0-9]{9}$/,
            message: "手机号格式错误",
          }
        ],
        role: [
          { required: true, message: "不能为空", trigger: "blur" }
        ],
        tableRoleSelected: [
          { required: true, type: "array", message: "不能为空" }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] },
        ]
      },
      userItems: null,

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [15, 30, 50, 100],
      pageSizeSelected: 15,
      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "type", label: "权限模板", type: "template", width: 100, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.roleDel }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },

      dialogRoleVisible: false,
      multipleSelectionAll: [],
      tableConfigAll: {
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
        { name: "type", label: "权限模板", type: "template", width: 100, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pageAll: [],

      dialogPersonVisible: false,
      selectionPerson: null,
      tableConfigPerson: {
        selectMode: "single",
        refresh: {
          topics: "user_change"
        },
        columns: [
          { name: "name", label: "姓名", width: 120, type: "router", router: { name: "personDetail", params: "id" } },
          { name: "gender", label: "性别", type: "enum", enum: "system_sex", width: 100 },
          { name: "departmentId", label: "部门", type: 'template', search: false, width: 100 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pagePerson: [],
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
    },
  },
  computed: {
    selectedRoleMap() {
      return this.form.tableRoleSelected.reduce((selectedRoleMap, selectedRole) => {
        const { id } = selectedRole;

        selectedRoleMap[id] = true;

        return selectedRoleMap;
      }, {});
    },
    ifSelfAcount() {
      const ifSelfAcount = this.form.id === this.$store.getters.userInfo.id;
      return ifSelfAcount;
    },
  },
  created() {
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
    closePerson(e) {
      this.form.userId = null
      this.form.userName = null
      this.userItems = null
    },

    clickPerson(data) {
      const { userId: id } = data;

      this.$toPage({
        name: 'personDetail',
        params: { id },
      }, false);
    },

    loadPagePerson(config) {
      let filters = [];
      let staticFilter = {
        filters: [{ column: "accountId", comparison: "IS_N", condition: "OR" }, {
          column: "accountId",
          comparison: "EQ",
          condition: "OR",
          params: this.$route.params.id
        }], condition: "AND"
      };
      filters.push(staticFilter);
      if (config.filters != null && config.filters.length > 0) {
        let filter = { filters: config.filters, condition: "AND" };
        filters.push(filter);
      }

      if (this.selectionPerson?.id != null) {
        filters = this.__andFilter(filters, {column: "id", comparison: "N_I", params: [this.form.userId]});
      }

      config.filters = filters;
      personService.queryPersonList(config).then(res => {
        if (res.status == 200) {
          this.pagePerson = res.data.rows
          this.tableConfigPerson.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },

    choosePerson() {
      this.selectionPerson = null
      this.selectionPerson = this.$refs.tablePerson.getSelection()
      if (this.selectionPerson == null) {
        this.form.userName = ''
        this.form.userId = ''
        this.dialogPersonVisible = false
      } else {
        this.form.userName = this.selectionPerson.name
        this.form.userId = this.selectionPerson.id
        this.userItems = {
          userId: this.form.userId,
          userName: this.form.userName
        }
        this.dialogPersonVisible = false
      }
    },

    loadPageAll(config) {
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },

    getData() {
      return new Promise((resolve, reject) => {
        const p1 = accountService.queryAccountById(this.$route.params.id).then(res => {
          if (res.status === 200) {
            const data = res.data ? res.data : {}
            this.form = { ...this.form, ...data }
            if (this.form.userId == null) {
              this.userItems = null
            } else {
              this.userItems = {
                userId: this.form.userId,
                userName: this.form.userName
              }
            }
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
        const p2 = accountService.getRolesByAccountId(this.$route.params.id).then(res => {
          if (res.status === 200) {
            if (res.data == null)
              return false
            this.form.tableRoleSelected = []
            for (let i = 0; i < res.data.length; i++)
              this.form.tableRoleSelected.push(res.data[i])
            this.totalCountSelected = this.form.tableRoleSelected.length
            this.originalTableRoleSelected = JSON.parse(
              JSON.stringify(res.data)
            );

          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
        Promise.allSettled([p1, p2]).then(resolve, reject)
      })
    },
    accountBack() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "account",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "account",
          },
          close: true,
        });
      }
    },
    accountAdd() {
      return this.$toPage("accountAdd");
    },

    handleSizeChangeSelected(val) {
      this.pageSizeSelected = val;
      this.currentPageSelected = 1;
    },
    handleCurrentChangeSelected(val) {
      this.currentPageSelected = val;
    },

    roleDel(row) {
      let id = row["id"];
      this.form.tableRoleSelected = this.form.tableRoleSelected.filter((item) => item.id != id);
      this.totalCountSelected = this.totalCountSelected - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },

    roleDelAll() {
      this.multipleSelectionSelected = []
      let selectionSelected = this.$refs.tableSelected.getSelection()
      this.multipleSelectionSelected = selectionSelected
      const length = this.multipleSelectionSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected[i].id;
        this.form.tableRoleSelected = this.form.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },

    saveAccount() {
      //给role做了非空验证，但是实际传回后端的是rolelist
      this.form.role = "success"
      this.tableDataBackToAccount["name"] = this.form.name;
      this.tableDataBackToAccount["mobile"] = this.form.mobile;
      this.tableDataBackToAccount["userId"] = this.form.userId;
      this.tableDataBackToAccount["ding"] = this.form.ding;
      this.tableDataBackToAccount["wechat"] = this.form.wechat;

      this.tableDataBackToAccount["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToAccount["bindIpAddress"] = this.form.bindIpAddress;
      this.tableDataBackToAccount["email"] = this.form.email;
      this.tableDataBackToAccount["description"] = this.form.description;
      this.tableDataBackToAccount["status"] = this.form.status;
      this.tableDataBackToAccount["flag"] = this.form.flag;

      this.tableDataBackToAccount["roleIdList"] = []
      for (let i = 0; i < this.form.tableRoleSelected.length; i++) {
        this.tableDataBackToAccount["roleIdList"].push(this.form.tableRoleSelected[i].id)
      }

      this.$refs.form.validate(async (valid) => {
        if (!valid) return;

        const ifRoleEmpty = this.tableDataBackToAccount["roleIdList"].length == 0;

        if (ifRoleEmpty) {
          return this.$message({
            message: '您未选择角色',
            type: 'warning'
          })
        }

        const { originalTableRoleSelected } = this;
        const currentTableRoleSelected = this.form.tableRoleSelected;
        const ifSelectedRolesChange = isSelectedRolesChange({
          originalTableRoleSelected,
          currentTableRoleSelected,
        });

        if (!this.ifSelfAcount && ifSelectedRolesChange) {
          try {
            const h = this.$createElement;
            const message = h("p", null, [
              h("p", null, "指定账户角色权限已更改，账户需要重新登录生效。"),
              h("p", null, "确定：保存更改。"),
              h("p", null, "取消：放弃更改。"),
            ]);
            const title = "提示";
            await this.$hiteConfirm(message, title, {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            });
          } catch (err) {
            console.log(err);
            return this.$message({
              type: "info",
              message: "已取消操作",
            });
          }
        }

        accountService.editAccount(this.tableDataBackToAccount).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            // this.$toPage({ name: "account", }, true)
            this.getData().then(() => {
              this.$nextTick(() => {
                this.unsave = false
              })
            })
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },

    chooseRoleAll() {
      this.multipleSelectionAll = []
      let selectionAll = this.$refs.tableAll.getSelection()
      const ipRangeArrSelect = selectionAll.filter(item => item.type === 'ipRange');
      const ipRangeForm = this.form.tableRoleSelected.filter(item => item.type === 'ipRange');
      const total = ipRangeArrSelect.length + ipRangeForm.length;
      if (total > 1 || total > 0 && this.form.tableRoleSelected.length > 0) {
        if (ipRangeArrSelect.length === 1 && ipRangeForm.length === 1) {
          if (ipRangeArrSelect[0].id === ipRangeForm[0].id) {
            // 什么都没做，就关闭，否则要走下面的权限角色判断校验
            this.dialogRoleVisible = false
            return;
          }
        }
        this.$message.error("网段限定角色不能与其他角色共同使用");
        return;
      }
      this.multipleSelectionAll = selectionAll
      let selected = []
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      for (let i = 0; i < this.form.tableRoleSelected.length; i++)
        if (selected.indexOf(this.form.tableRoleSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.form.tableRoleSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAll[i].id) != -1)
          this.form.tableRoleSelected.push(this.multipleSelectionAll[i])
      this.totalCountSelected = this.form.tableRoleSelected.length;
      this.dialogRoleVisible = false
    },
  },
};
