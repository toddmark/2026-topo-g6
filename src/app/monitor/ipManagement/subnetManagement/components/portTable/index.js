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
    port2Desc: {
      type: Map,
      default: () => new Map(),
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
    add() {
      const newItem = getNewItem();
      this.tableData = [newItem, ...this.tableData];
    },
    handlePortChange(args = {}) {
      const { value, scope } = args;
      const desc = this.port2Desc.get(value);
      scope.row.desc = desc || "";
    },
  },
};
