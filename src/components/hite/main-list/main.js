export default {
  name: "HiteMainList",
  props: {
    layout: {
      type: String,
      default: "total, sizes, prev, pager, next",
    },
    pageSizes: {
      type: Array,
      default: () => [10, 20, 50, 100],
    },
    itemKey: {
      type: String,
      default: "id",
    },
    currentPage: {
      type: Number,
      default: 1,
    },
    pageSize: {
      type: Number,
      default: () => this.pageSizes[0],
    },
    total: {
      type: Number,
      default: 0,
    },
    small: {
      type: Boolean,
      default: false,
    },
    popperClass: {
      type: String,
      default: "select_bottom",
    },
    immediate: {
      type: Boolean,
      default: true,
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    innerCurrentPage: {
      get() {
        return this.currentPage;
      },
      set(val) {
        this.$emit("update:currentPage", val);
      },
    },
  },
  watch: {
    "total": {
      handler(val) {
        this.loadPage();
      },
    },
  },
  created() {
    if (this.immediate) {
      this.loadPage();
    }
  },
  methods: {
    onSizeChange(pageSize) {
      this.$emit("update:pageSize", pageSize);
      this.loadPage();
    },
    onPageNumChange(pageNum) {
      this.$emit("update:currentPage", pageNum);
      this.loadPage();
    },
    loadPage() {
      this.$emit("load", {
        pageNum: this.currentPage,
        pageSize: this.pageSize,
      });
    },
  },
};
