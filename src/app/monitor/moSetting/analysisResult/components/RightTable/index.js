import Pagination from "@/utils/pagination";
import { getArray } from "@/utils/index";

export default {
  name: "RightTable",
  props: {
    list: {
      type: Array,
      default: () => [],
    },
    column: Array
  },
  data() {
    return {
      tableConfig: {
        height: 600,
        selectMode: false,
        total: 0,
        columns: this.column,
      },
      pager: new Pagination(),
      page: [],
    };
  },
  watch: {
    list: {
      handler(val) {
        this.page = JSON.parse(JSON.stringify(val));
      },
      immediate: true,
    },
  },
};
