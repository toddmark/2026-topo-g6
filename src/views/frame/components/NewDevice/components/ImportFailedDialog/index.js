import { getTableConfig } from "./utils/config";
import { queryFailedList } from "./utils/request";

export default {
  name: "ImportFailedDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "失败列表",
    },
    recordId: {
      type: String,
      default: "newDevice",
    },
    orderId: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      loading: true,
      page: [],
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async loadPage(config) {
      const { recordId, orderId } = this;
      const { success, message, page, total } = await queryFailedList({
        path: { recordId, orderId },
        data: config,
      });

      this.loading = false;

      if (!success) {
        return this.$errorTip(message);
      }

      this.page = page;
      this.$set(this.tableConfig, "total", total);
    },
  },
};
