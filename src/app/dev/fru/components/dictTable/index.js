import { getArray } from "@/utils/index";
import utils from "@/utils/utils";
import { getTableConfig } from "./utils/config";

const { uuid } = utils;

export default {
  name: "DictTable",
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      tableData: [],
      tableConfig: getTableConfig({ vm: this }),
      outerValueStore: null,
    };
  },
  watch: {
    value: {
      handler(val) {
        if (this.outerValueStore !== val) {
          this.updateTableData(val);
        }
      },
      immediate: true,
    },
  },
  methods: {
    updateTableData(val) {
      val = JSON.parse(JSON.stringify(getArray(val)));
      this.tableData = val.map((item) => {
        return {
          ...item,
          id: uuid(),
        };
      });
    },
    updateOuterValue() {
      const newValue = JSON.parse(JSON.stringify(this.tableData)).map(
        (item) => {
          const { id, ...rest } = item;
          return {
            ...rest,
          };
        }
      );

      this.outerValueStore = newValue;

      this.$emit("change", newValue);
      this.dispatch("ElFormItem", "el.form.change", [newValue]);
    },
    loadPage(config) {},
    refresh() {
      const selection = this.$refs.table.getSelection();
      // 触发dom更新，渲染测试结果
      this.tableData = [...this.tableData];
      this.$nextTick(() => {
        if (this.$refs.resourceTable) {
          // 回显选中项
          selection.forEach((selectedRow) => {
            this.$refs.table.toggleRowSelection(selectedRow, true);
          });
        }
      });
    },
    toTop(row, index) {
      if (index == 0) {
        return;
      }
      this.tableData.splice(index, 1);
      this.tableData.splice(0, 0, row);
      this.updateOuterValue();
    },
    moveUp(row, index) {
      if (index == 0) {
        return;
      }
      this.tableData.splice(index, 1);
      this.tableData.splice(index - 1, 0, row);
      this.updateOuterValue();
    },
    moveDown(row, index) {
      if (index == this.tableData.length - 1) {
        return;
      }
      this.tableData.splice(index, 1);
      this.tableData.splice(index + 1, 0, row);
      this.updateOuterValue();
    },
    toBottom(row, index) {
      if (index == this.tableData.length - 1) {
        return;
      }
      this.tableData.splice(index, 1);
      this.tableData.splice(this.tableData.length, 0, row);
      this.updateOuterValue();
    },
    onIptChange() {
      this.updateOuterValue();
    },
    add() {
      this.tableData.push({
        id: uuid(),
        label: "",
        value: "",
        description: "",
      });

      this.updateOuterValue();
    },
    del(selection) {
      const idMap = selection.reduce((idMap, item) => {
        idMap.set(item.id, true);
        return idMap;
      }, new Map());

      this.tableData = this.tableData.filter((item) => {
        return !idMap.has(item.id);
      });
      this.updateOuterValue();
    },
    singleDel(row) {
      this.del([row]);
    },
    async batchDel() {
      let selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        if (this.tableData.length > 0) {
          const { action } = await this.$commonHiteConfirm({
            text: "要删除全部数据吗?",
          });
          if (action === "cancel") return;
          selection = this.tableData;
        } else {
          this.$message({
            message: "请至少选择一条数据，再批量删除",
            type: "warning",
          });
        }
      }

      this.del(selection);
    },
  },
};
