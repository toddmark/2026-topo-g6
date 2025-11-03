import resourceMeta from '@/app/components/meta/resource/index.vue'
import { getArray } from "@/utils/index";
import { IfTypeIsDate, getAdvancedSearchable } from "./utils/index";
import { getDatePickerOptions } from "./utils/config";
import { export_json_to_excel } from "@/utils/Export2Excel";

export default {
  name: "HiteMainTable",
  components: {
    resourceMeta
  },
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
    sortable: {
      type: [Boolean, String],
      default: "custom",
    },
    searchBar: {
      type: Boolean,
      default() {
        return true;
      }
    },
    isShowSearchMode: {
      type: Boolean,
      default: true,
    },
    immediate: {
      type: Boolean,
      default() {
        return true;
      }
    },
    highlightCurrentRow: {
      type: Boolean,
      default: false,
    },
    paginationBrief: {
      type: Boolean,
      default() {
        return false;
      }
    },
    ifShowSplitLine: {
      // 是否显示操作列
      type: Boolean,
      default: true,
    },
    showOperation: { // 是否显示操作列
      type: Boolean,
      default() {
        return true;
      }
    },
    forceShowOperation: {
      type: Boolean,
      default: false,
    },
    meta: { // 高级搜索有资源类型时，搜索表头的资源类型可以限定类型
      type: String,
      default: "Resource",
    },
    ignore: { // 高级搜索有资源类型时，对搜索表头的资源类型进行过滤
      require: false,
      // default: "Subnet,device",
      default: ""
    },
    isShowSnapshot: {
      type: Boolean,
      default: false,
    },
    fileName: {
      type: String,
      default: "",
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
      enumMap: {},
      optionMap: {},
      resourceNameLabelMap: {},
      dateRangePickerOptions: getDatePickerOptions(),
      advancedSearched: false, // 是否进行过高级搜索
      quickFilterVisible: false,
      quickFilterForm: {},
      snapshotLoading: false,
    }
  },
  computed: {
    adaptive() {
      if (this.$$dialogOpen) {
        return false
      }
      return true
    },

    quickFilterCondition() {
      const columns = this.config.columns?.filter(item => {
        if (item.enum) {
          if (item.hideQuickFilter) {
            return false;
          }
          if (typeof item.hidden === 'function') {
            return !item.hidden();
          } else {
            return true;
          }
        } else {
          if (['template','enum'].includes(item.type) && item.options?.length > 0) {
            return true;
          }
          return false;
        }
      });

      let columnGroup = [];
      columns?.forEach(item => {
        let searchable = true;
        if (item.search === false || item.search === "false" || item.type === "expand") {
          searchable = false;
        } else if (typeof item.hidden === "function") {
          const ifHidden = item.hidden();
          searchable = !ifHidden;
        }
        if(searchable) {
          if (item.enum) {
            const enumsOptions = this.__getOptions(item.enum)
            columnGroup.push([item, enumsOptions]);
          } else if(item.options) {
            columnGroup.push([item, item.options])
          }
        }
        this.$set(this.quickFilterForm, item.name, [])
      });
      if(columnGroup.length === 0) {
        return false;
      } else {
        return columnGroup;
      }
    },

    quickFilterNums() {
      let result = 0;
      for (let key in this.quickFilterForm) {
        result += this.quickFilterForm[key].length;
      }
      return result;
    },

    advancedColumns() {
      return this.search.columns.filter(item => item.advancedSearchable);
    },
  },
  created() {
    this.init();
    if (this.immediate) {
      this.loadPage();
    }
  },
  mounted() {
    const resourceRoot = this.__getMetaClass("Resource")
    if (resourceRoot) {
      this.resourceInfo([resourceRoot])
    }
  },
  methods: {
    IfTypeIsDate,
    init() {
      this.initSearch(this.config.columns);
      if (this.config.pageNum == null) {
        this.config.pageNum = 1;
      }
      if (this.config.pageSize == null) {
        this.$set(this.config, "pageSize", this.$$pageSizes[0]);
      }
      this.sort = this.config.sort;
    },
    initSearch(columns) {
      this.search.filters = []
      this.search.mode = "keywords"
      this.search.columns.splice(0, this.search.columns.length);
      if (columns != null && columns.length > 0) {
        for (let column of columns) {
          if (column.enum != undefined && column.enum != "") {
            this.enumMap[column.name] = column.enum;
          } else if (column.options != undefined && column.options.length > 0) {
            this.optionMap[column.name] = column.options
          }

          let searchable = true;
          if (column.search === false || column.search === "false" || column.type === "expand") {
            searchable = false;
          } else if (typeof column.hidden === "function") {
            const ifHidden = column.hidden();
            searchable = !ifHidden;
          }

          if (searchable) {
            let value = column.name;
            if (column.column != null) {
              value = column.column;
            }
            this.search.columns.push({
              value: value,
              type: column.type,
              label: column.label,
              isBoolean: column.isBoolean ? true : false,
              enumName: column.enum,
              options: column.options,
              meta: column.type === 'meta' ? true : false,
              enumMultiple: column.enumMultiple,
              containRoot: column.containRoot,
              advancedSearchable: getAdvancedSearchable({ column }),
            });
          }
        }
      }
    },
    reloadData() {
      if (this.search.mode == 'advanced' && this.search.filters && this.search.filters.length > 0 && !this.advancedSearched) {
        return
      }
      // this.config.pageNum = 1
      if (this.config.pageSize == null) {
        this.$set(this.config, "pageSize", this.$$pageSizes[0]);
      }
      this.loadPage();
    },
    onKeywordSearch() {
      this.config.pageNum = 1
      this.loadPage();
    },
    onFilterSearch() {
      this.config.pageNum = 1
      this.loadPage();
      this.advancedSearched = true
    },
    addFilter() {
      this.search.filters.push({
        column: "",
        comparison: "EQ",
        params: "",
        paramsFR: "",
        paramsBC: "",
        paramsArr: [],
        condition: "AND"
      });
    },
    delFilter(index) {
      this.search.filters.splice(index, 1);
    },
    onSortChange(sort, type) {
      this.sort = sort;
      if (this.sort != null) {
        if (type == "IP" || type == "ip") {
          this.sort.type = "IP";
        } else {
          this.sort.type = "";
        }
      }
      this.loadPage();
    },
    onCurrent(val) {
      this.$emit('current', val);
    },
    onRowClick(val) {
      this.$emit('rowClick', val);
    },
    onCurrentChange(val) {
      this.$emit('currentChange', val);
    },
    onRowDBClick(val) {
      this.$emit('rowDBClick', val);
    },
    onPageNumChange(pageNum) {
      this.config.pageNum = pageNum;
      this.loadPage();
      this.scrollToTop();
    },
    onSizeChange(pageSize) {
      this.$set(this.config, "pageSize", pageSize);
      this.loadPage();
      this.scrollToTop();
    },
    scrollToTop() {
      const staticTable = this.$refs.table;

      if (staticTable) {
        staticTable.scrollTo(0, 0);
      }
    },
    getSelection() {
      return this.$refs.table.getSelection();
    },
    onSelectionChange(selection) {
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
    expandChange(row, expandedData) {
      this.$emit("expand-change", row, expandedData);
    },
    listCellClick(...args) {
      this.$emit("listCellClick", ...args);
    },
    loadPage() {
      let config = {
        pageNum: this.config.pageNum || 1,
        pageSize: this.config.pageSize || this.$$pageSizes[0],
        filters: [],
        order: "",
      }
      if (this.search.columns != null && this.search.columns.length > 0) {
        if (this.search.mode == "keywords") {
          if (!this.__isNullOrBlank(this.search.keywords)) {
            for (let col of this.search.columns) {
              if (col.enumName != null && col.enumName != '') {
                const dictionaryCache = this.$store.getters.dictionaryInfo;
                const dictInfo = dictionaryCache[col.enumName];
                const options = getArray(dictInfo?.options);
                const ks = []

                if (col.enumMultiple) {
                  const keywordsArr = this.search.keywords.split(',')
                  keywordsArr.forEach(keywords => {
                    for (let option of options) {
                      if (option.label.toLowerCase().includes(keywords.toLowerCase())) {
                        const enumValue = this.changeType(dictInfo, option.value)
                        ks.push(enumValue)
                      }
                    }

                  })
                  ks && ks.length > 0 && config.filters.push({
                    column: col.value,
                    type: col.type,
                    comparison: "LIKE",
                    params: ks.join(','),
                    condition: "or"
                  })
                } else {
                  if (dictInfo?.dataType === "boolean") {
                    for (let option of options) {
                      if (option.label.toLowerCase().includes(this.search.keywords.toLowerCase())) {
                        const enumValue = this.changeType(dictInfo, option.value)
                        if (enumValue === true) {
                          config.filters.push({
                            column: col.value,
                            type: col.type,
                            comparison: "EQ",
                            params: true,
                            condition: "or"
                          })
                        } else if (enumValue === false) {
                          config.filters.push({
                            column: col.value,
                            type: col.type,
                            comparison: "EQ",
                            params: false,
                            condition: "or"
                          })
                        }
                      }
                    }
                  } else {
                    for (let option of options) {
                      if (option.label.toLowerCase().includes(this.search.keywords.toLowerCase())) {
                        const enumValue = this.changeType(dictInfo, option.value)
                        ks.push(enumValue)
                      }
                    }
                    ks && ks.length > 0 && config.filters.push({
                      column: col.value,
                      type: col.type,
                      comparison: "IN",
                      params: ks,
                      condition: "or"
                    })
                  }
                }
              } else if (col.options != undefined && col.options.length > 0) {
                let arr = [];
                if (col.enumMultiple) {
                  const keywordsArr = this.search.keywords.split(',')
                  keywordsArr.forEach(keywords => {
                    for (let option of col.options) {
                      if (option.label.toLowerCase().includes(keywords.toLowerCase())) {
                        arr.push(option.value)
                      }
                    }

                  })
                  arr && arr.length > 0 && config.filters.push({
                    column: col.value,
                    type: col.type,
                    comparison: "LIKE",
                    params: arr.join(','),
                    condition: "or"
                  })
                } else {
                  if (typeof col.options[0].value === 'boolean') {
                    for (let option of col.options) {
                      if (option.label.toLowerCase().includes(this.search.keywords.toLowerCase())) {
                        if (option.value === true) {
                          config.filters.push({
                            column: col.value,
                            type: col.type,
                            comparison: "EQ",
                            params: true,
                            condition: "or"
                          })
                        } else if (option.value === false) {
                          config.filters.push({
                            column: col.value,
                            type: col.type,
                            comparison: "EQ",
                            params: false,
                            condition: "or"
                          })
                        }
                      }
                    }
                  } else {
                    for (let option of col.options) {
                      if (option.label.toLowerCase().includes(this.search.keywords.toLowerCase())) {
                        arr.push(option.value)
                      }
                    }
                    arr && arr.length > 0 && config.filters.push({
                      column: col.value,
                      type: col.type,
                      comparison: "IN",
                      params: arr,
                      condition: "or"
                    })
                  }
                }
              } else if (col.meta) {
                const ks = []
                for (let entry of Object.entries(this.resourceNameLabelMap)) {
                  if (entry[1].toLowerCase().includes(this.search.keywords.toLowerCase())) {
                    ks.push(entry[0])
                  }
                }
                ks && ks.length > 0 && config.filters.push({
                  column: col.value,
                  type: col.type,
                  comparison: "IN",
                  params: ks,
                  condition: "or"
                })
              } else {
                config.filters.push({
                  column: col.value,
                  type: col.type,
                  comparison: "like",
                  params: this.search.keywords,
                  condition: "or"
                });
              }
            }
          }
        } else {
          for (let ft of this.search.filters) {
            if (!this.__isNullOrBlank(ft.column) && !this.__isNullOrBlank(ft.comparison)) {
              if (ft.paramsFR != undefined && ft.paramsBC != undefined && (ft.paramsFR != "" || ft.paramsBC != "") && ft.comparison == "BT") {
                ft.params = ft.paramsFR + ',' + ft.paramsBC
              }
              if (ft.paramsArr !== undefined && ft.paramsArr.length != 0 && (ft.comparison == "IN" || ft.comparison == "N_I")) {
                ft.params = JSON.stringify(ft.paramsArr)
              }
              let newobj = { ...ft }
              if (ft.comparison != 'IS_N' && ft.comparison != 'IS_NN' && ft.comparison != "BT" && ft.comparison != "IN" && ft.comparison != "N_I" && (ft.params == null || ft.params === '')) {
                if (['NE', 'NOT_LIKE'].includes(ft.comparison)) {
                  newobj.comparison = 'IS_NN'
                } else {
                  newobj.comparison = 'IS_N'
                }
              }
              delete newobj.paramsFR
              delete newobj.paramsBC
              delete newobj.paramsArr
              delete newobj.isBoolean

              const isEmptyString = newobj.comparison === "IS_N" && newobj.params === "";

              if (isEmptyString) {
                const newFilters = [];
                const originalCondition = JSON.parse(JSON.stringify(newobj));
                const newCondition = JSON.parse(JSON.stringify(newobj));

                originalCondition.condition = "OR";
                newCondition.condition = "OR";
                newCondition.comparison = "EQ";
                console.log('ft',ft);
                newFilters.push(this.__newFilter(originalCondition));
                if (!this.IfTypeIsDate(ft.type)) {
                  newFilters.push(this.__newFilter(newCondition));
                }
                console.log(newFilters)
                config.filters.push(this.__andFilters(config.filters, { filters: newFilters, condition: "AND" }));
              } else {
                console.log(config.filters)
                config.filters.push(JSON.parse(JSON.stringify(newobj)));
              }
            }
          }
        }
      }

      this.combineQuickFilter(config);

      if (this.sort != null) {
        config.sort = this.sort;
      }

      if (config.sort != null) {

      }
      this.$emit("load", config);
    },

    combineQuickFilter(config) {
      // 组装快捷筛选参数
      if (this.quickFilterNums > 0) {
        const filters = [];
        for (let key in this.quickFilterForm) {
          const selected = this.quickFilterForm[key];
          if (selected.length > 0) {
            const currentColumn = this.search.columns.find(item => item.value === key);
            if(currentColumn?.enumMultiple) {
              //NMS2-7947 报表通知页面，筛选通讯方式失败
              filters.push(this.__newFilter({
                "column": key, "comparison": "LIKE", "params": selected[0], "condition": "AND",
              }));
            } else {
              filters.push(this.__newFilter({
                "column": key, "comparison": "IN", "params": selected, "condition": "AND",
              }));
            }
          }
        }
        config.filters = this.__andFilters(config.filters, filters);
      }
    },

    getSystemComparisonIgnore(args = {}) {
      const { filter } = args;
      const ignoreSigns = ["EXIT", "NOT_EXIT"];

      if (!filter.type || filter.type === "text") {
        ignoreSigns.push("IS_N", "IS_NN");
      }

      return ignoreSigns;
    },

    changeHandle(index, val, filter) {
      //介于和在列表中的paramsFR等暂时不清空
      this.changeCom({ index, filter })
      // this.search.filters[index].params = ""
      // this.search.filters[index].comparison = ""
      if (this.search.columns && this.search.columns.length > 0) {
        for (let col of this.search.columns) {
          if (col.value == val) {
            this.search.filters[index].isBoolean = false
            this.search.filters[index].enumMultiple = false
            this.search.filters[index].meta = false
            this.search.filters[index].containRoot = col.containRoot
            if (col.isBoolean) {
              this.search.filters[index].isBoolean = true
            } else if (col.meta) {
              this.search.filters[index].meta = true
            } else if (col.enumMultiple) {
              this.search.filters[index].enumMultiple = true
            }
            filter.type = col.type;
            if (col.enumMultiple) {
              filter.comparison = 'LIKE'
            } else {
              filter.comparison = 'EQ'
            }
            break
          }
        }
      }
    },
    changeCom({ index, filter }) {
      if (filter.comparison == 'IN' || filter.comparison == 'N_I') {
        this.search.filters[index].params = []
        if (this.enumMap[filter.column] != undefined && this.enumMap[filter.column] != '') {
          const dictionary = this.$store.getters.dictionaryInfo[this.enumMap[filter.column]]
          const option = dictionary.options?.[0]
          if (option) {
            let enumValue = this.changeType(
              dictionary,
              option.value
            )
            this.search.filters[index].params = [enumValue]
          }
        } else if (this.optionMap[filter.column] != undefined && this.optionMap[filter.column] != '') {
          this.search.filters[index].params = [this.optionMap[filter.column][0].value]
        }
      } else {
        this.search.filters[index].params = ""
        if (this.enumMap[filter.column] != undefined && this.enumMap[filter.column] != '') {
          const dictionary = this.$store.getters.dictionaryInfo[this.enumMap[filter.column]]
          const option = dictionary.options?.[0]
          if (option) {
            let enumValue = this.changeType(
              dictionary,
              option.value
            )
            this.search.filters[index].params = enumValue
          }
        } else if (this.optionMap[filter.column] != undefined && this.optionMap[filter.column] != '') {
          this.search.filters[index].params = this.optionMap[filter.column][0].value
        }
      }
      if (this.IfTypeIsDate(filter.type) && filter.comparison.toUpperCase() === "BT") {
        filter.paramsFR = "";
        filter.paramsBC = "";
      }
    },
    resourceInfo(res) {
      res.forEach(item => {
        this.resourceNameLabelMap[item.name] = item.label;
        if (item.children && item.children.length > 0) {
          this.resourceInfo(item.children);
        }
      })
    },
    rankChange() {
      this.$emit('rank-change')
    },
    handlerTotalChanged(val) {
      let curPage = this.config.pageNum || 1;
      let curPageSize = this.config.pageSize || this.$$pageSizes[0];
      let maxPage = Math.max(1, Math.ceil(val / curPageSize));
      if (curPage > maxPage) {
        this.config.pageNum = maxPage;
        this.loadPage();
      }
    },
    handleDatePickerRangeChange({ index, value }) {
      value = getArray(value);
      const [paramsFR = "", paramsBC = ""] = value;
      const newValue = {
        ...this.search.filters[index],
        paramsFR,
        paramsBC,
        params: "", // clear params to prevent caching
      };
      this.$set(this.search.filters, index, newValue);
    },
    openQuickFilter() {
      this.quickFilterVisible = true;
    },
    clearQuickFilter() {
      this.quickFilterForm = {};
      this.onKeywordSearch();
    },
    quickFilterChange(val) {
      this.onKeywordSearch();
    },
    snapshot() {
      if (!this.page || this.page.length === 0) {
        this.$message.warning('当前无数据可导出');
        return;
      }

      this.snapshotLoading = true;

      try {
        // 获取可见的列配置（排除操作列等）
        const visibleColumns = this.config.columns.filter(column => {
          // 排除隐藏列
          if (typeof column.hidden === 'function' && column.hidden()) {
            return false;
          }
          if (column.hidden === true) {
            return false;
          }
          // 排除操作列
          if (column.type === 'operation' || column.type === 'expand') {
            return false;
          }
          return true;
        });

        // 构建表头
        const header = visibleColumns.map(column => column.label || column.name);

        // 构建数据
        const data = this.page.map(row => {
          return visibleColumns.map(column => {
            const { name: columnName,  } = column;
            let value = row[columnName];

            // 处理枚举值
            if (column.enum && value != null) {
              const enumOptions = this.__getOptions(column.enum);
              const matchedOption = enumOptions?.find(opt => opt.value === value);
              if (matchedOption) {
                value = matchedOption.label;
              }
            }
            // 处理自定义选项
            else if (column.options && value != null) {
              const matchedOption = column.options.find(opt => opt.value === value);
              if (matchedOption) {
                value = matchedOption.label;
              }
            }
            // 处理布尔值
            else if (typeof value === 'boolean') {
              value = value ? '是' : '否';
            } else if (column.type === "perf") {
              value = this.$refs.table.getPerfCellValue(row, column)
            }
            // 处理null/undefined
            else if (value == null) {
              value = '';
            }

            return value;
          });
        });

        // 生成文件名（使用当前时间戳）
        const now = new Date();
        const timestamp = now.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }).replace(/[\/:\s]/g, '');
        const filename = this.fileName || `数据导出_${timestamp}`;

        // 导出Excel
        export_json_to_excel({
          header,
          data,
          filename,
          autoWidth: true,
          bookType: 'xlsx'
        });

        this.$message.success('导出成功');
      } catch (error) {
        console.error('导出失败:', error);
      } finally {
        this.snapshotLoading = false;
      }
    },
  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
          this.reloadData()
        } else {
          this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
          this.search.keywords = "";
          this.quickFilterForm = {};
        }
        this.advancedSearched = false
      }
    },
    "config.columns": {
      handler(val) {
        this.initSearch(val);
      },
      deep: true
    },
    "config.total": {
      handler(val) {
        this.handlerTotalChanged(val);
      },
      immediate: true,
      deep: true
    },
    "config.pageSize": {
      handler(val) {
        const ifIncludesConfigPageSize = this.$$pageSizes.includes(val);

        if (!ifIncludesConfigPageSize) {
          this.config.pageSize = this.$$pageSizes[0];
        }
      },
      immediate: true,
      deep: true,
    },
    "page": {
      handler(val) {
        if (val.length ===0 && this.config.pageNum > 0) {
          this.config.pageNum = this.config.pageNum - 1;
          this.loadPage();
        }
      },
    }
  },
}
