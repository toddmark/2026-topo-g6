import { getTableConfig } from "./utils/config";
import { queryPage } from "./utils/request";

export default {
  name: "LogOriginTable",
  props: {
    selectedLog: {
      type: Object,
    },
    recordId: {},
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      page: [],
      selectedRow: null,
    };
  },
  watch: {
    selectedLog: {
      handler(val) {
        if (val) {
          this.$nextTick(() => {
            this.$refs.table.reloadData();
          });
        }
      },
      immediate: true,
    },
  },
  methods: {
    async loadPage(config) {
      const { recordId } = this;
      const { orderId } = this.selectedLog;
      const { success, message, page, total } = await queryPage({
        path: { recordId, orderId },
        data: config,
      });

      this.loading = false;

      if (!success) {
        return this.$errorTip(message);
      }

      this.page = page;
      this.rowClick({ selectedRow: page[0] });
      this.$set(this.tableConfig, "total", total);
    },
    setSelectedRow({ selectedRow, highlightRow }) {
      this.selectedRow = selectedRow;
      if (highlightRow) {
        this.$refs.table.setCurrentRow(highlightRow);
      } else {
        this.$emit("cancel-loading");
      }
    },
    listCellClick(args) {
      const { event, cell, scope, column, index } = args;
      // 停止事件冒泡
      event.stopPropagation();
      const { row: highlightRow } = scope;
      this.rowClick({ selectedRow: cell, highlightRow });
    },
    rowClick({ selectedRow, highlightRow = selectedRow }) {
      this.setSelectedRow({ selectedRow, highlightRow });
      this.$emit("select-row", { selectedRow, highlightRow });
    },
  },
};
