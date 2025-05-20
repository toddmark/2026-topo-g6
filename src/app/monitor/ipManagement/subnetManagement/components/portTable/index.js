import {
  list2Map,
  filterBetweenArrays,
  addIdToArrayItem,
  deleteIdToArrayItem,
  deduplicate,
} from "@/utils/index";
import {
  getTableCfg,
  getNewItem,
  getPort2Desc,
  getSltTbDlgCfg,
} from "./utils/config";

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
    options: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableCfg: getTableCfg({ vm: this }),
      tableData: [],
      sltTbDlgCfg: getSltTbDlgCfg(),
      outerValue: this.value,
    };
  },
  computed: {
    port2Desc() {
      return getPort2Desc({ list: this.options });
    },
    sltBtnDisabled() {
      const map = list2Map({ list: this.tableData, key: "value" });

      return this.options.every((opt) => {
        return map.has(opt.value);
      });
    },
  },
  watch: {
    value: {
      handler(val) {
        // 比较引用
        if (val !== this.outerValue) {
          this.tableData = addIdToArrayItem(val);
        }
      },
      immediate: true,
    },
    tableData: {
      handler(val) {
        val = deduplicate({ list: val });
        val = deleteIdToArrayItem(val);
        this.outerValue = val;
        this.dispatch("ElFormItem", "el.form.change", [val]);
        this.$emit("change", val);
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    del(ids) {
      ids.forEach((delId) => {
        const idx = this.tableData.findIndex((item) => item._id === delId);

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

      this.del([row._id]);
    },
    add() {
      const newItem = getNewItem();
      const description = this.port2Desc.get(newItem.value);
      newItem.description = description || "";

      this.tableData = [newItem, ...this.tableData];
    },
    openSltTbDlg() {
      const { options, tableData } = this;
      this.sltTbDlgCfg.visible = true;
      this.sltTbDlgCfg.page = filterBetweenArrays({
        array: options,
        excludeArrays: tableData,
        key: "value",
      });
    },
    closeSltTbDlg() {
      this.sltTbDlgCfg = getSltTbDlgCfg();
    },
    confirmSltTbDlg(data = {}) {
      this.closeSltTbDlg();

      const { selection } = data;
      this.tableData = [...selection, ...this.tableData];
    },
    handlePortChange(args = {}) {
      const { value, scope } = args;
      const description = this.port2Desc.get(value);
      scope.row.description = description || "";
    },
  },
};
