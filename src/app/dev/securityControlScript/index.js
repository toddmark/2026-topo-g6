import scriptSvc from "@/api/dev/securityControlScriptService";
import { getTableConfig } from "./utils/config";

export default {
  name: "SecurityControlScript",
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
    };
  },
  activated() {
    this.refresh();
  },
  methods: {
    loadPage(config) {
      scriptSvc.page(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    goAdd() {
      this.$toPage({
        name: "securityControlScriptAdd",
      });
    },
    goEdit(row) {
      this.$toPage({
        name: "securityControlScriptEdit",
        params: {
          id: row.id,
        },
      });
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      scriptSvc.remove({ ids }).then((res) => {
        if (res.status === 200) {
          this.$deleteInfo(res.data);
          this.$refs.table.reloadData();
        } else {
          this.$errorTip("删除失败:" + res.message);
        }
      });
    },
    singleDel(row) {
      this.del(`${row.id}`);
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

      this.del(selection.map((item) => item.id).join(","));
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};
