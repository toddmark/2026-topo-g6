import accountService from "@/api/systemSetting/account/accountService";
import { debounce } from "lodash";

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
        tableRoleSelected: [],
      },

      weiXin: false,
      dingDing: false,

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [15, 30, 50, 100],
      pageSizeSelected: 15,
      tableConfigSelected: {
        selectMode: "null",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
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
    },
  },
  created() {
    this.getData()
  },
  methods: {
    getData() {
      accountService.queryAccountById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          const data = res.data ? res.data : {}
          this.form = { ...this.form, ...data };
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.loadPageSelected()
    },

    loadPageSelected() {
      accountService.getRolesByAccountId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.form.tableRoleSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.form.tableRoleSelected.push(res.data[i])
          this.totalCountSelected = this.form.tableRoleSelected.length

        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    accountBack() {
      this.$backPage({
        to: {
          name: "account",
        },
        close: true,
      });
    },
    accountAdd() {
      return this.$toPage("accountAdd");
    },
    accountEdit() {
      return this.$toPage({
        name: "accountEdit",
        params: {
          id: this.$route.params.id,
        },
      }, true)
    },

    handleSizeChangeSelected(val) {
      this.pageSizeSelected = val;
      this.currentPageSelected = 1;
    },
    handleCurrentChangeSelected(val) {
      this.currentPageSelected = val;
    },

  },
};
