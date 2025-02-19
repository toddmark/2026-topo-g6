import Pagination from "@/utils/pagination";
import { getArray } from "@/utils/index";

export default {
  name: "LeftTable",
  props: {
    list: {
      type: Array,
      default: () => [],
    },
    levelOptions: {
      type: Array,
      default: () => [
        {
          label: "高级",
          value: "HIGH",
          color: "#E52626",
        },
        {
          label: "中级",
          value: "MED",
          color: "#FF8A00",
        },
        {
          label: "低级",
          value: "LOW",
          color: "#39ADFF",
        },
        {
          label: "正常",
          value: "NONE",
          color: "#34982A",
        },
      ],
    },
    column: Array
  },
  data() {
    return {
      tableConfig: {
        height: 600,
        selectMode: false,
        total: 0,
        columns: this.column
      },
      levelSettings: {},
      pager: new Pagination(),
      page: [],
    };
  },
  watch: {
    levelOptions: {
      handler(val) {
        this.levelSettings = val.reduce((acc, opt) => {
          const { value } = opt;
          acc[value] = { ...opt };
          return acc;
        }, {});
      },
      immediate: true,
    },
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.page = getArray(this.list);

      // const firstIndex = 0;
      // this.rowClick({ row: this.page[firstIndex], index: firstIndex });
    },
    getLevelColor(value) {
      return this.levelSettings[value]?.color;
    },
    getLevelLabel(value) {
      return this.levelSettings[value]?.label;
    },
    rowClick({ row, index }) {
      this.setSelectedRow({ row });
      this.$emit("row-click", { row, index });
    },
    setSelectedRow({ row }) {
      if (row) {
        this.$refs.table.setCurrentRow(row);
      }
    },
  },
};
