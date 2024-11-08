import { getArray } from "@/utils/index";
import { getTableConfig } from "./utils/config";

export default {
  name: "ResourceTable",
  props: {
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      checkAll: {
        compareWithBaseline: false,
        compareWithLast: false,
      },
      indeterminate: {
        compareWithBaseline: false,
        compareWithLast: false,
      },
    };
  },
  watch: {
    data: {
      handler(val) {
        this.setHeaderCheckboxStatus({ list: val });
      },
      immediate: false,
    },
  },
  methods: {
    setHeaderCheckboxStatus(params = {}) {
      const list = getArray(params.list);

      ["compareWithBaseline", "compareWithLast"].forEach((property) => {
        const checkedCount = list.filter((row) => {
          return row[property];
        }).length;

        const ifCheckAll = checkedCount > 0 && checkedCount === list.length;
        const ifIndeterminate = checkedCount > 0 && checkedCount < list.length;

        this.checkAll[property] = ifCheckAll;
        this.indeterminate[property] = ifIndeterminate;
      });
    },
    handleCheckAllChange(data) {
      const {
        scope: {
          column: { name: property },
        },
        value,
      } = data;

      this.data.forEach((row) => {
        this.setItemCheck({ row, property, value });
      });

      this.$emit("check-all-change", { property, value });
    },
    handleCheckChange(data) {
      const { scope, value } = data;
      const {
        column: { name: property },
        row,
      } = scope;

      this.setItemCheck({ row, property, value });
    },
    // property: view update delete
    setItemCheck({ row, property, value }) {
      row[property] = value;

      const list = this.data;
      const checkedCount = list.filter((row) => {
        return row[property];
      }).length;

      const ifCheckAll = checkedCount > 0 && checkedCount === list.length;
      const ifIndeterminate = checkedCount > 0 && checkedCount < list.length;

      this.checkAll[property] = ifCheckAll;
      this.indeterminate[property] = ifIndeterminate;

      // 点击与基线对比
      // 若check与基线对比，则与上一次对比取消选中；
      if (property === "compareWithBaseline") {
        if (value) {
          this.setItemCheck({ row, property: "compareWithLast", value: false });
        }
      } else if (property === "compareWithLast") {
        if (value) {
          this.setItemCheck({
            row,
            property: "compareWithBaseline",
            value: false,
          });
        }
      }

      this.$emit("check-change", { row, property, value });
    },
  },
};
