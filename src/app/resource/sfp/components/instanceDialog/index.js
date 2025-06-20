import { getTableConfig } from "./utils/config";
import { queryList, resetRequest } from "./utils/request";

export default {
  name: "InstanceDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    form: {
      type: Object,
      default: () => ({}),
    },
    title: {
      type: String,
      default: "设备清单",
    },
  },
  data() {
    return {
      loading: true,
      page: [],
      tableConfig: getTableConfig({ vm: this }),
    };
  },
  methods: {
    async loadPage(config) {
      const { model } = this.form;

      config = JSON.parse(JSON.stringify(config));
      config.model = model;

      const { list, total } = await queryList(config);

      this.loading = false;
      this.page = list;
      this.tableConfig.total = total;
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    async reset(list) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认重置阈值吗?",
      });

      if (action !== "confirm") return;

      const { form } = this;
      const { success, data, message } = await resetRequest({ list, form });

      if (success) {
        this.$batchResult({
          data,
          type: "重置阈值",
          resultParams: { title: "结果" },
        });
        this.refresh();
      } else {
        this.$errorTip(message);
      }
    },
    singleReset(row) {
      this.reset([row]);
    },
    batchReset() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量重置阈值",
          type: "warning",
        });
        return;
      }

      this.reset(selection);
    },
    close() {
      this.$emit("close");
    },
    confirm() {
      this.$emit("confirm");
    },
  },
};
