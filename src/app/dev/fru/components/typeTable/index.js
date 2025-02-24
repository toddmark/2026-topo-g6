import TypeDialog from "../typeDialog/index.vue";
import { getTableConfig, getTypeDialogCfg } from "./utils/config";
import { getPage, deleteRequest } from "./utils/request";

export default {
  name: "TypeTable",
  components: { TypeDialog },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      typeDialogCfg: getTypeDialogCfg(),
      page: [],
      fru_type_enum: "fru_type_enum",
    };
  },
  methods: {
    async loadPage(config) {
      const { success, data, total, message } = await getPage({ config });

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    openTypeDialog(args = {}) {
      const { data, disabled = false, title = "新增FRU类型解析" } = args;
      this.typeDialogCfg.visible = true;
      this.typeDialogCfg.data = data;
      this.typeDialogCfg.disabled = disabled;
      this.typeDialogCfg.title = title;
    },
    closeTypeDialog() {
      this.typeDialogCfg = getTypeDialogCfg();
    },
    add() {
      this.openTypeDialog();
    },
    edit(row) {
      this.openTypeDialog({
        data: row,
        title: `编辑FRU类型解析 - ${this.__translateByEnum(
          this.fru_type_enum,
          row.fruType
        )}`,
      });
    },
    look(row) {
      this.openTypeDialog({
        data: row,
        disabled: true,
        title: `查看FRU类型解析 - ${this.__translateByEnum(
          this.fru_type_enum,
          row.fruType
        )}`,
      });
    },
    async del({ ids }) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      const { success, message } = await deleteRequest({ ids });

      if (success) {
        this.$success("删除成功");
      } else {
        this.$errorTip("删除失败:" + message);
      }
    },
    singleDelete(row) {
      this.del({ ids: `${row.id}` });
    },
    batchDelete() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del({ ids: selection.map((item) => item.id).join(",") });
    },
    typeDialogSuccess() {
      this.closeTypeDialog();
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};
