import appAccoutService from "@/api/systemSetting/account/appAccount.js";

export default {
  name: 'sampling',
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [{ name: "appId", label: "标识", width: 300 },
        // { name: "status", label: "状态", type:"enum", enum:"sso_account_status", width: 80},
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
        { name: "lastTime", label: "上次访问时间", type: Date, width: 150 },
        { name: "lastLogin", label: "上次登录时间", type: Date, width: 150 },
        { name: "description", label: "描述", width: 250 },
        { name: "createdBy", label: "创建人", width: 100 },
        { name: "createdTime", label: "创建时间", type: Date, width: 150 },],
        operation: {
          actions: [
            {
              label: "删除", icon: "account-del", act: this.deleteOne, validate: (row, index) => {
                return row.flag == "1";
              }
          }]
        },
        stripe: false
      },
      page: [],
      add:{
        show: false,
        data: {type: "sampling"}
      }
    }

  },
  methods: {
    loadPage(config) {
      config.type = "sampling";
      appAccoutService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    addClick() {
      this.add.show = true;
    },
    confirmAdd(){
      appAccoutService.create(this.add.data).then(res => {
        this.closeAdd();
      }).catch( err => {
      })
    },
    closeAdd(){
      this.add.show = false;
      this.add.data = {type: "sampling"};
    },
    batchDelete() {
    },
    deleteOne(row) {
    },
  },
};