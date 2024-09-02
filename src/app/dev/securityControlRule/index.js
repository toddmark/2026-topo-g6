import ruleSvc from "@/api/dev/securityControlRuleService";
import CopyDialog from "./components/copyDialog/index.vue";
import { getTableConfig, getCopyDialog } from "./utils/config";

export default {
  name: "SecurityControlRule",
  components: { CopyDialog },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      copyDialogData: getCopyDialog(),
    };
  },
  activated() {
    this.refresh();
  },
  methods: {
    loadPage(config) {
      ruleSvc.page(config).then((res) => {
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
        name: "securityControlRuleAdd",
      });
    },
    goEdit(row) {
      this.$toPage({
        name: "securityControlRuleEdit",
        params: {
          id: row.id,
        },
      });
    },
    showCopyDialog(row) {
      this.copyDialogData.visible = true;
      this.copyDialogData.data = row;
    },
    closeCopyDialog() {
      this.copyDialogData = getCopyDialog();
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      ruleSvc.remove({ ids }).then((res) => {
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
