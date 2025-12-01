import { copyObject } from "@/utils/index";
import { getTableConfig } from "./utils/config";
import { queryAccountList } from "../utils/request";

export default {
  name: "AccountDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selectedAccountIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      loading: false,
      tableConfig: getTableConfig(),
      page: [],
    };
  },
  methods: {
    confirmSelect() {
      const selection = this.$refs.table.getSelection();
      this.$emit("confirm", {
        selection,
      });
    },
    closeDialog() {
      this.$emit("close");
    },
    async loadPage(config) {
      const model = copyObject(config);

      const filters = [
        this.__newFilter({
          column: "id",
          comparison: "N_I",
          params: this.selectedAccountIds,
        }),
        this.__newFilter({
          column: "flag",
          comparison: "EQ",
          params: "1",
        }),
        // this.__newFilter({
        //   column: "type",
        //   comparison: "NE",
        //   params: "ipRange",
        // }),
      ];
      model.filters = this.__andFilters(model.filters, filters);

      const { success, rows, total, message } = await queryAccountList(model);

      if (!success) {
        return this.$errorTip(message);
      }

      this.tableConfig.total = total;
      this.page = rows;
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
  },
};
