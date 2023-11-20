export default {
  name: "HitePageTable",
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
      sort: {},
      enumMap: {}
    }
  },
  created() {
    if (this.config.columns != null && this.config.columns.length > 0) {
      for (let column of this.config.columns) {
        if(column.enum != undefined && column.enum != ""){
          this.enumMap[column.name] = column.enum;
        }
        if (column.search === false || column.search === "false") {
        } else {
          let value = column.name;
          if(column.column != null){
            value = column.column;
          }
          this.search.columns.push({ value: value, label: column.label, isBoolean: column.isBoolean? true: false });
        }
      }
    }
    if (this.config.pageNum == null) {
      this.config.pageNum = 1;
    }
    if (this.config.pageSize == null) {
      this.config.pageSize = this.$$pageSizes[0];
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
      this.config.pageNum = 1
      this.loadPage();
    },
    onFilterSearch() {
      this.config.pageNum = 1
      this.loadPage();
    },
    addFilter() {
      this.search.filters.push({ column: "", comparison: "EQ", params: "",paramsFR: "",paramsBC: "",paramsArr: [], condition: "AND" });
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
    toggleRowSelection(row, selected) {
      this.$refs.table.toggleRowSelection(row, selected)
    },
    clearSelection() {
      this.$refs.table.clearSelection()
    },
    setCurrentRow(row) {
      this.$refs.table.setCurrentRow(row)
    },
    loadPage() {
      let config = {
        pageNum: this.config.pageNum || 1,
        pageSize: this.config.pageSize || this.$$pageSizes[0],
        filters: [],
        order: "",
      }
      if(this.search.columns != null && this.search.columns.length > 0){
        if(this.search.mode == "keywords"){
          if(!this.__isNullOrBlank(this.search.keywords)){
            for(let col of this.search.columns){
              config.filters.push({column: col.value, comparison: "like", params: this.search.keywords, condition: "or"});
            }
            // config.condition = "or";
          }
        }else{
          for(let ft of this.search.filters){
            if(!this.__isNullOrBlank(ft.column) && !this.__isNullOrBlank(ft.comparison)){
              if(ft.paramsFR != undefined && ft.paramsBC != undefined && (ft.paramsFR != "" || ft.paramsBC != "") && ft.comparison == "BT"){
                ft.params = ft.paramsFR+','+ ft.paramsBC            
              }
              if(ft.paramsArr !== undefined && ft.paramsArr.length != 0 && (ft.comparison == "IN" || ft.comparison == "N_I")){
                ft.params = JSON.stringify(ft.paramsArr)
              }
              let newobj = { ...ft }
              delete newobj.paramsFR
              delete newobj.paramsBC
              delete newobj.paramsArr
              delete newobj.isBoolean
              config.filters.push(JSON.parse(JSON.stringify(newobj)));
            }
          }
        }
      }
      if(this.sort != null){
        config.sort = this.sort;
      }
      this.$emit("load", config);
    },
    changeHandle(index,val) {
      //介于和在列表中的paramsFR等暂时不清空
      this.search.filters[index].params = ""
      this.search.filters[index].comparison = ""
      if(this.search.columns && this.search.columns.length > 0) {
        for(let col of this.search.columns){
          if(col.value == val) {
            this.search.filters[index].isBoolean = false
            if(col.isBoolean) {
              this.search.filters[index].isBoolean = true
            } 
            if(col.enumName != null && col.enumName != '') {
              this.search.filters[index].enumName = col.enumName
            } else {
              this.search.filters[index].enumName = undefined
            }
            break
          }
        }
      }
      
    },
    changeCom(index) {
      this.search.filters[index].params = ""
    }
  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
        } else {
          this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
          this.search.keywords = "";
        }
      }
    }
  },
  computed: {
  }
}
