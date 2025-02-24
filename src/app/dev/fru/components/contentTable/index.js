import ContentDialog from "../contentDialog/index.vue";
import { getDefaultForm } from "../contentDialog/utils/config";
import { getTableConfig, getContentDialogCfg } from "./utils/config";
import { getPage, deleteRequest } from "./utils/request";

export default {
  name: "ContentTable",
  components: { ContentDialog },
  props: {
    fruType: {},
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      contentDialogCfg: getContentDialogCfg(),
      page: [],
      fru_type_enum: "fru_type_enum",
      fru_content_value_enum: "fru_content_value_enum",
    };
  },
  methods: {
    async loadPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.fruType = this.fruType;

      const { success, data, total, message } = await getPage({
        config: model,
      });

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    openTypeDialog(args = {}) {
      const { data, disabled = false, title = "新增FRU解析" } = args;
      this.contentDialogCfg.visible = true;
      this.contentDialogCfg.data = data;
      this.contentDialogCfg.disabled = disabled;
      this.contentDialogCfg.title = title;
    },
    closeTypeDialog() {
      this.contentDialogCfg = getContentDialogCfg();
    },
    add() {
      this.openTypeDialog({
        data: { ...getDefaultForm(), fruType: this.fruType },
      });
    },
    edit(row) {
      this.openTypeDialog({
        data: row,
        title: `编辑FRU解析`,
      });
    },
    look(row) {
      this.openTypeDialog({
        data: row,
        disabled: true,
        title: `查看FRU解析`,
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
