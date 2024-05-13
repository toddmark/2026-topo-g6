import { queryList, executeRule, deleteRule } from "./utils/request";
import { getTableConfig } from "./utils/constant";

export default {
  name: "VideoRules",
  data() {
    return {
      tableConfig: getTableConfig({ vueComp: this }),
      page: [],
    };
  },
  methods: {
    async queryRules() {
      const { rows, total, status, message } = await queryList();

      if (status !== 200) {
        return this.$errorTip(message);
      }

      this.page = rows;
      this.tableConfig.total = total;
    },
    addRule() {
      this.$toPage(
        {
          name: "videoRuleAdd",
        },
        true
      );
    },
    editRule(row) {
      this.$toPage(
        {
          name: "videoRuleEdit",
          params: {
            id: row.id,
          },
        },
        true
      );
    },
    async executeRule(row) {
      const { action } = await this.$commonHiteConfirm({ text: "确认执行吗?" });
      if (action === "cancel") return;
      const { status, message } = await executeRule(row.id);

      if (status === 200) {
        this.$success();
        this.$refs.table.reloadData();
      } else {
        this.$errorTip(`执行失败:${message}`);
      }
    },
    async deleteRule(ids) {
      const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      if (action === "cancel") return;

      const { status, data, message } = await deleteRule(ids);

      if (status === 200) {
        this.$deleteInfo(data);
        this.$refs.table.reloadData();
      } else {
        this.$errorTip(`删除失败:${message}`);
      }
    },
    async singleDel(row) {
      this.deleteRule(row.id);
    },
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }

      this.deleteRule(selection.map((item) => item.id));
    },
    changeStatusColor(status) {
      if (status === "0") {
        return "failed";
      } else if (status === "1") {
        return "succeed";
      } else {
        return "executing";
      }
    },
    refreshData() {
      this.tableConfig.pageNum = 1;
      this.$refs.table?.reloadData();
    },
  },
};
