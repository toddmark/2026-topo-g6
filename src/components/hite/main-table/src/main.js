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
      sort: {}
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
    this.sort = this.config.sort;
    this.loadPage();
  },
  mounted() {
  },
  methods: {
    reloadData(){
      this.loadPage();
    },
    onKeywordSearch() {
      this.loadPage();
    },
    onFilterSearch() {
      this.loadPage();
    },
    addFilter() {
      this.search.filters.push({ column: "", comparison: "eq", params: "", condition: "and" });
    },
    delFilter(index) {
      this.search.filters.splice(index, 1);
    },
    onSortChange(sort) {
      this.sort = sort;
      this.loadPage();
    },
    onCurrent(val) {
      this.$emit('current',val);
    },
    onRowClick(val) {
      this.$emit('rowClick', val);
    },
    onRowDBClick(val) {
      this.$emit('rowDBClick', val);
    },
    onPageNumChange(pageNum) {
      this.config.pageNum = pageNum;
      this.loadPage();
    },
    onSizeChange(pageSize) {
      this.config.pageSize = pageSize;
      this.loadPage();
    },
    getSelection(){
      return this.$refs.table.getSelection();
    },
    onSelectionChange(selection){
      this.$emit("selectionChange", selection);
    },
    loadPage() {
      let config = {
        pageNum: this.config.pageNum || 1,
        pageSize: this.config.pageSize || 10,
        filter: {filters: []},
        order: "",
      }
      if(this.search.columns != null && this.search.columns.length > 0){
        if(this.search.mode == "keywords"){
          if(!this.isNullOrBlank(this.search.keywords)){
            for(let col of this.search.columns){
              config.filter.filters.push({column: col.value, comparison: "like", params: this.search.keywords, condition: "or"});
            }
            // config.condition = "or";
          }
        }else{
          for(let ft of this.search.filters){
            if(!this.isNullOrBlank(ft.column) && !this.isNullOrBlank(ft.comparison)){
              config.filter.filters.push(JSON.parse(JSON.stringify(ft)));
            }
          }
        }
      }
      if(this.sort != null){
        config.sort = this.sort;
      }
      this.$emit("load", config);
    },
  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
        } else {
          this.search.filters.push({ column: "", comparison: "eq", params: "", condition: "and" });
          this.search.keywords = "";
        }
      }
    }
  },
  computed: {
  }
}
