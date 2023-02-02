export default {
  name: "HiteMainTable",
  model: {
    prop: 'config'
  },
  props: {
    config: {
      type: Object,
      default() {
        return {
          columns: [],
        }
      },
    },
    page: Array,
    readonly: {
      type: Boolean,
      default() {
        return false;
      }
    },
  },
  data() {
    return {
      search: {
        mode: "keywords",
        keywords: "",
        filters: [],
        columns: []
      },
    }
  },
  created() {
    if (this.config.columns != null && this.config.columns.length > 0) {
      for (let column of this.config.columns) {
        if (column.search === false || column.search === "false") {
        } else {
          this.search.columns.push({ value: column.name, label: column.label });
        }
      }
    }
    if (this.config.pageNum == null) {
      this.config.pageNum = 1;
    }
    if (this.config.pageSize == null) {
      this.config.pageSize = 10;
    }
    this.$emit("load");
  },
  mounted() {
  },
  methods: {
    onKeywordSearch() {
    },
    onFilterSearch() {
    },
    addFilter() {
      this.search.filters.push({ column: "", comparison: "", params: "" });
    },
    onSortChange(val) {
      this.$emit('sortChange');
    },
    onCurrent(val) {
      this.$emit('');
    },
    onRowClick(val) {
      this.$emit('');
    },
    onRowDBClick(val) {
      this.$emit('');
    },
    onPageNumChange() {

    },
    onSizeChange(pageSize) {
    },
    reloadPage() {
    },
  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
        } else {
          this.search.filters.push({ column: "", comparison: "", params: "" });
          this.search.keywords = "";
        }
      }
    }
  },
  computed: {
  }
}
