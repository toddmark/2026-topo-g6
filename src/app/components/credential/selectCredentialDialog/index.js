import { getArray } from "@/utils/index";
import { getTableConfig } from "./utils/config";
import { queryPage } from "./utils/request";

export default {
  name: "updateCredentialDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selectedIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      page: [],
    };
  },
  methods: {
    async loadPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      const filters = [
        this.__newFilter({
          column: "id",
          comparison: "N_I",
          params: this.selectedIds,
        }),
      ];
      model.filters = this.__andFilters(model.filters, filters);

      const { success, data, total, message } = await queryPage({
        config: model,
      });

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    close() {
      this.$emit("close");
    },
    confirm() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据",
          type: "warning",
        });
        return;
      }

      this.$emit("selectionChange", selection);
    },
    displayConditions({ row }) {
      const conditions = getArray(row.conditions);
      return conditions.join("，");
    },
  },
};
