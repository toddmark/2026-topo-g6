import { getTableCfg, getNewItem } from "./utils/config";

export default {
  name: "PortTable",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  watch: {
    value: {
      handler(val) {
        // 比较引用
        if (val !== this.tableData) {
          this.tableData = val;
        }
      },
      immediate: true,
    },
    tableData: {
      handler(val) {
        this.dispatch("ElFormItem", "el.form.change", [val]);
        this.$emit("change", val);
      },
      deep: true,
      immediate: true,
    },
  },
  data() {
    return {
      tableCfg: getTableCfg({ vm: this }),
      tableData: [],
    };
  },
  methods: {
    del(ids) {
      ids.forEach((delId) => {
        const idx = this.tableData.findIndex((item) => item.id === delId);

        if (idx > -1) {
          this.tableData.splice(idx, 1);
        }
      });
    },
    async singleDel(row) {
      if (this.tableData.length === 1) {
        this.$message({
          message: "至少保留一条端口数据",
          type: "warning",
        });
        return;
      }

      this.del([row.id]);
    },
    async batchDel() {
      const selection = this.$refs.portTable.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      if (selection.length === this.tableData.length) {
        this.$message({
          message: "至少保留一条端口数据",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.id));
    },
    add() {
      const newItem = getNewItem();
      this.tableData = [newItem, ...this.tableData];
    },
  },
};
