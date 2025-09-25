import { queryPage, delAppAccount, changeStatus } from "./utils/request";
import { getTableConfig, getGenerateTokenDialogCfg } from "./utils/config";
import GenerateTokenDialog from "./components/generateTokenDialog/index.vue";

export default {
  name: "AppAccount",
  components: {
    GenerateTokenDialog,
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      loading: false,
      generateTokenDialogCfg: getGenerateTokenDialogCfg(),
    };
  },
  methods: {
    async loadPage(config) {
      const res = await queryPage(config, { vm: this });

      if (!res.success) {
        this.$errorTip(res.message);
        return;
      }

      this.page = res.list;
      this.tableConfig.total = res.total;
    },
    toAddPage() {
      return this.$toPage({
        name: "appAccountAdd",
      });
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      const { success, data, message } = await delAppAccount({ ids });

      if (!success) {
        return this.$errorTip("删除失败: " + message);
      }

      this.$deleteInfo(data);
    },
    singleDel(row) {
      this.del([row.id]);
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.id));
    },
    async changeStatus(row) {
      const status = row.status == "1" ? "2" : "1";

      this.loading = true;

      const { success, message } = await changeStatus({ status, id: row.id });

      this.loading = false;

      if (!success) {
        return this.$errorTip(
          `${data.status == "2" ? "停用失败：" : "启用失败："}${message}`
        );
      }

      this.$message({
        message: data.status == "2" ? "停用成功" : "启用成功",
        type: "success",
      });
    },
    toEditPage(row) {
      return this.$toPage({
        name: "appAccountEdit",
        params: {
          id: row.id,
        },
      });
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
    openGenerateTokenDialog(row) {
      this.generateTokenDialogCfg.visible = true;
      this.generateTokenDialogCfg.id = row.id;
    },
    closeGenerateTokenDialog() {
      this.generateTokenDialogCfg = getGenerateTokenDialogCfg();
    },
  },
};
