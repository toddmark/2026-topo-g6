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
      this.setSelectedRow(page[0]);
      this.$set(this.tableConfig, "total", total);
    },
    setSelectedRow(row) {
      this.selectedRow = row;
      if (this.selectedRow) {
        this.$refs.table.setCurrentRow(this.selectedRow);
      } else {
        this.$emit("cancel-loading");
      }
    },
    handleCurrentChange(row) {
      this.setSelectedRow(row);
      this.$emit("select-row", row);
    },
  },
};
