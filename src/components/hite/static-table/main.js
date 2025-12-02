import Vue from "vue";
import Sortable from "sortablejs";
import indicatorService from '@/api/display/indicator';
import { splitString, getArray, getObject } from "@/utils/index";
import ListCell from "./components/listCell/index.vue";
import ExpandRows from "./utils/expandRows";

export default {
  name: "HiteStaticTable",
  components: { ListCell },
  model: {
    prop: 'value',
    event: ['action', 'rowClick', 'change']
  },
  props: {
    config: {
      type: Object,
      default() {
        return {
          // selectMode: 'multi',
          selectMode: 'single',
          operation: {label: '操作', actions: []},
          sort: {},
          columns: [],
          showEmptyImg: false
        }
      },
    },
    value: {
      type: Array,
      default() {
        return [];
      }
    },
    sortable: {
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      }
    },
    disabled: {
      type: Boolean,
      default() {
        return false;
      }
    },
    showOperation: { // 是否显示操作列
      type: Boolean,
      default() {
        return true;
      }
    },
    border: {
      type: Boolean,
      default: true,
    },
    forceShowOperation: {
      type: Boolean,
      default: false,
    },
    noHover: {
      type: Boolean,
      default() {
        return false;
      }
    },
    adaptive: { // 高度是自适应的还是内容撑开的
      type: Boolean,
      default() {
        return false;
      }
    },
    headerCellStyle: {},
    highlightCurrentRow: {
      type: Boolean,
      default() {
        return false;
      }
    },
    cacheExpandedRows: {
      type: Boolean,
      default: false,
    },
    isUuidAsKey: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      selection: null,
      sort: {prop: '', order: ''},
      defaultSelection: null,
      showEmpty: false,
      showNoColumnEmpty: false,
      // 全选是否可用
      allSelectable: true,
      firstInitValue: true,
      heightWatched: false,
      indicators: [],
      resourceId2Indicator: {},
      resizeObserver: null,
      // 多行格子的点击项
      crtListCell: null,
      // tableData是value的copy，目的是可以在内部操作数据，刷新el-table
      tableData: [],
      currentIndex: null,
      expandRowsIns: new ExpandRows({
        cacheExpandedRowsKey: this.config.cacheExpandedRowsKey,
      }),
    };
  },
  created() {
    if (this.config != null) {
      if (this.config.selectMode == null) {
        this.config.selectMode = "multi";
      }
      if (this.config.selectMode == "multi") {
        this.selection = [];
      } else if (this.config.selectMode == "single") {
        this.selection = {};
      } else {
        this.selection = null;
      }
      if (this.config.columns == null) {
        this.config.columns = [];
      }
      if (this.config.sort != null) {
        this.sort.prop = this.config.sort.column;
        this.sort.order = this.config.sort.order;
      }
      if (this.config.operation == null) {
        this.config.operation = {}
      }
      if (this.config.selection != null) {
        this.defaultSelection = this.config.selection;
      }
    }
    window.setTimeout(() => {
      this.showEmpty = true
    }, 500)
    window.setTimeout(() => {
      this.showNoColumnEmpty = true
    }, 1000)

    this.initIndicators();
  },
  deactivated() {
    let list = document.getElementsByClassName("el-tooltip__popper");
    if (list.length > 0) {
      list[list.length - 1].style.display = "none";
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  methods: {
    initIndicators() {
      const columns = getArray(this.config.columns);
      const indicators = [];

      columns.forEach((col) => {
        const ifPerfCol = col.type === "perf";
        if (ifPerfCol) {
          indicators.push(col.name);
        }
      })

      this.indicators = indicators;
    },
    getPersonName(id) {
      if (id == null || id == '') {
        return ''
      } else {
        return this.$store.getters.accountMap[id]
      }
    },
    sortChange(params) {
      let sort = null;
      let type = null;
      if (params.order != null) {
        sort = {column: params.prop};
        if (params.order === "ascending") {
          sort.order = "asc";
        } else if (params.order === "descending") {
          sort.order = "desc";
        }
        for (let col of this.config.columns) {
          if (col.name == sort.column) {
            type = col.dataType;
            if (type == null) {
              type = col.type;
            }
            break;
          }
        }
      }
      this.$emit('sortChange', sort, type);
    },
    handleCurrentChange(val) {
      this.$emit('current', val);
    },
    rowClick(index, row) {
      this.crtListCell = null;
      this.$emit('rowClick', index, row);
    },
    headerClick(column, event) {
      this.$emit('headerClick', column, event);
    },
    rowDBClick(row, column, event) {
      this.$emit("rowDBClick", row, column, event);
    },
    onSingleSelect(row) {
      if (this.config.selectMode == "single") {
        this.selection = row;
        this.$forceUpdate();
        this.$emit('selectionChange', this.selection);
      }

      this.$emit('current-change', row);
    },
    onSelectionChange(val) {
      this.selection = val;
      this.$emit('selectionChange', this.selection);
    },
    onManualSelectAllChange(selection) {
      if (this.tableData.length === 0) {
        this.$refs.table.clearSelection();
      }

      this.selection = selection;
      this.$emit('onManualSelectAllChange', this.selection);
    },
    onManualSelectChange(selection, row) {
      this.selection = selection;
      this.$emit('onManualSelectChange', this.selection, row);
    },
    getSelection() {
      return this.selection;
    },
    expandChange(row, expandedData) {
      if (this.config.cacheExpandedRows) {
        this.expandRowsIns.set({ row });
      }
      this.$emit("expand-change", row, expandedData);
    },
    showDate(v, column) {
      return this.__formatTime(v, "YYYY-MM-DD HH:mm:ss");
    },
    onRowAction(row, index, act, action) {
      if (act != null && typeof (act) === 'function') {
        act(row, index, action.name);
      } else {
        this.$message.error("未定义操作");
      }
    },
    getActionIconLoading(args = {}) {
      const { scope, action } = args;
      return scope.row[`_${action.name}Loading`];
    },
    activeActions(row, index) {
      let res = [];
      for (let raw of this.config.operation.actions) {
        if (raw.permission != null) {
          let ifHasPermission = true;
          let permission = raw.permission;

          if (typeof permission === "function") {
            // use result of permission function
            permission = permission({ row, index });
          }

          if (typeof permission === "string") {
            ifHasPermission = this.$hasPermission(permission);
          } else {
            ifHasPermission = Boolean(permission);
          }

          if (!ifHasPermission) {
            continue;
          }
        }

        let action = JSON.parse(JSON.stringify(raw));
        action.act = () => {
          raw.act(row, index, action.name);
        }
        let v = true;
        if (raw.validate != null && typeof (raw.validate) === 'function') {
          v = raw.validate(row, index, action);
        }
        if (v == true) {
          res.push(action);
        } else {
          if (action.hide) {
          } else {
            action.disabled = true;
            res.push(action);
          }
        }
      }
      return res;
    },
    linkClick(row, column) {
      let params = {};
      let queries = {};
      if (column.router.params != null && column.router.params != "") {
        if (Array.isArray(column.router.params)) {
          for (let param of column.router.params) {
            params = this.addParam(params, param, row);
          }
        } else {
          params = this.addParam(params, column.router.params, row);
        }
      }
      if (column.router.query != null && column.router.query != "") {
        if (Array.isArray(column.router.query)) {
          for (let query of column.router.query) {
            queries = this.addQuery(queries, query, row);
          }
        } else {
          queries = this.addQuery(queries, column.router.query, row);
        }
      }
      let newRouter = {name: column.router.name, params: params, query: queries};
      this.$toPage(newRouter);
    },
    addParam(params, param, row) {
      let key;
      let paramKey;
      if (typeof param == 'string') {
        key = param;
        paramKey = param;
      } else {
        key = param.key;
        paramKey = key;
        if (param.paramKey != null && param.paramKey != "") {
          paramKey = param.paramKey;
        }
      }
      if (key != null) {
        params[paramKey] = row[key];
      } else {
        params = Object.assign(params, param)
      }
      return params;
    },
    addQuery(queries, query, row) {
      let key;
      let queryKey;
      if (typeof query == 'string') {
        key = query;
        queryKey = query;
      } else {
        key = query.key;
        queryKey = key;
        if (query.queryKey != null && query.queryKey != "") {
          queryKey = query.queryKey;
        }
      }
      queries[queryKey] = row[key];
      return queries;
    },
    getCellValue(row, column) {
      try {
        let name = column.name;

        if (column.type === "list") {
          if (column.listKey) {
            name = column.listKey;
          }
        }

        // 如果name的组成形式是 A.B，则先要判断row.A是否为null，否则直接获取，容易报错Cannot read properties of null
        const ns = name.split('.')

        let result = null
        if (ns.length > 1) {
          let nsJoint = ns[0]
          result = row[nsJoint]
          if (result== null) {
            return
          }
          for (let i = 1; i < ns.length - 1; i++) {
            result = result[ns[i]]
            if (result== null) {
              return
            }
          }
          result = result[ns[ns.length - 1]];
        } else {
          result = row[name];
        }
        if (result != null) {
          if(column.unit != null && column.unit != ""){
            if (column.unit === "秒") {
              return this.__formatDiff(result);
            }

            return this.__tFormatUnit({value: result, unit: column.unit, divisor: column.divisor});
          }else{
            return result;
          }
        }
      } catch (ex) {
        console.log(ex);
      }
      return "";
    },
    getPerfCellValue(row, column) {
      let name = column.name;
      const {resourceId2Indicator} = this;
      let result = resourceId2Indicator[row.id] && resourceId2Indicator[row.id][name];
      if(result != null && column.unit != null && column.unit != ""){
        return this.__tFormatUnit({value: result, unit: column.unit, divisor: column.divisor});
      }
      return result;
    },
    getCellMetaLabel(name, template) {
      return this.__getMetaLabel(name, template)
    },
    evalHtml(row, html) {
      try {
        if (html != null) {
          const reg = /\${([a-zA-Z_0-9\.]+)}/
          let execObj
          while (execObj = reg.exec(html)) {
            const replacedExpression = eval(execObj[1])
            html = html.replace(execObj[0], replacedExpression)
          }
          return html;
        }
      } catch (ex) {
        console.log(ex);
      }
      return "";
    },
    evalVue(row, column, index) {
      this.$nextTick(() => {
        try {
          if (column.vue != null) {
            let vue = column.vue
            const node = document.getElementById(column.name + index)
            if (!node) {
              return
            }
            vue = "<span>" + vue + "</span>"
            const reg = /\${([a-zA-Z_0-9\.]+)}/
            let execObj
            while (execObj = reg.exec(vue)) {
              const replacedExpression = eval(execObj[1])
              vue = vue.replace(execObj[0], replacedExpression)
            }
            new Vue({
              el: '#' + column.name + index,
              template: vue, //#app将会被替换为<app/>标签
            })

          }
        } catch (ex) {
          console.log(ex);
        }
      })
    },
    evalCell(row, index, text, scope) {
      try {
        let result = eval(text);
        if (result == null) {
          return "";
        } else {
          return result;
        }
      } catch (ex) {
        console.log(text);
        console.log(ex);
      }
      return "";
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
    headerCellClassNameFun({column, columnIndex}) {
      if(this.config.hideExpand && column.type == 'expand') {
        return 'headerCellHide'
      }
      // 当表格存在selection时（即可选），获取selection的索引
      let selectIndex = -1
      const ifMultiMode = this.config.selectMode == 'multi';
      const {readonly, disabled, allSelectable} = this;

      // 多选模式 & 非只读且禁用||禁用全选
      if (ifMultiMode && (!readonly && disabled || !allSelectable)) {
        selectIndex = 0
        if (this.config.showIndex) {
          selectIndex = 1
        }
      }
      if (selectIndex > -1 && columnIndex === selectIndex) {
        return 'headerCellClassNameDis'
      }
      return 'headerCellClassName'
    },
    cellClassNameFun({column, columnIndex}) {
      if(this.config.hideExpand && column.type == 'expand') {
        return 'cellHide'
      }
      return 'cellClassName'
    },
    toggleRowExpansion(row, expanded) {
      this.$refs.table.toggleRowExpansion(row, expanded)
    },
    rowDrag() {
      const tbody = this.$refs.table.$el.querySelector('.el-table__body-wrapper tbody')
      new Sortable(tbody, {
        handle: '.column-drag-row',
        animation: 20,
        forceFallback: true,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        onEnd: ({newIndex, oldIndex}) => {

          if (newIndex == oldIndex) return
          // 下面的副作用是确定的，排序需要改变外面传进来的数组
          const currRow = this.tableData.splice(oldIndex, 1)[0]
          this.tableData.splice(newIndex, 0, currRow);
        }
      })
    },
    // resetHeight: debounce(function (val) {
    //   console.log('val.contentRect.height:', val.contentRect.height);
    //   this.$set(this.config, 'height', val.contentRect.height + 1)
    // }, 10),
    resetHeight(val) {
      this.$set(this.config, 'height', val.contentRect.height + 1)
    },
    watchHeight() {
      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(items => {
          items.forEach((item) => {
            this.resetHeight(item)
          })
        });
        this.$nextTick(() => {
          if (!this.$refs.table) return;
          this.resizeObserver.observe(this.$refs.tableWrapper);
        })
      }
    },
    getColumnClassName({column}) {
      let columnClassNames = [];

      if (column.type === "router") {
        columnClassNames.push("router-tool-tip-color");
      }

      if (column.className) {
        const classNameType = typeof column.className;

        if (classNameType === "string") {
          columnClassNames.push(column.className);
        } else if (classNameType === "function") {
          const className = column.className();

          if (typeof className === "string") {
            columnClassNames.push(className);
          }
        }
      }

      return columnClassNames.join(" ");
    },
    queryIndicatorsOnValueChange() {
      const indicators = getArray(this.indicators);
      const tableData = getArray(this.tableData);
      if (indicators.length > 0 && tableData.length > 0) {
        const resourceIds = tableData.map((item) => item.id);
        const reqData = {resourceIds, indicators};
        indicatorService.queryBatchResourceIndicator(reqData)
          .then((res) => {
            if (res.status == 200) {
              this.resourceId2Indicator = getObject(res.data);

              // 将resourceId2Indicator中的 最近采集时间 设置到tableData中
              tableData.forEach((item) => {
                const indicators = this.resourceId2Indicator[item.id];
                if (indicators) {
                  item.indicatorLastSamplingTime =
                    indicators.indicatorLastSamplingTime;
                }
              });

              this.tableData = [...this.tableData];
            }
          })
      }
    },
    handleCellMouseEnter(row, column, cell, event) {
      // const trEle = this.findParentEle(event.target, 'TR')
      // if(trEle && !trEle.classList.contains("hover-row-new")) {
      //   trEle.classList.add('hover-row-new')
      // }
    },
    handleCellMouseLeave(row, column, cell, event) {
      // const trEle = this.findParentEle(event.target, 'TR')
      // if(trEle && trEle.classList.contains("hover-row-new")) {
      //   trEle.classList.remove('hover-row-new')
      // }
    },
    getList(args = {}) {
      const { data, splitSymbol = ";" } = args;
      let list = [];

      if (typeof data === "string") {
        list = splitString({ data, symbol: splitSymbol });
      } else {
        list = getArray(data);
      }

      return list;
    },
    listCellClick(...args) {
      const { cell } = args[0];
      this.crtListCell = cell;
      this.$emit("list-cell-click", ...args);
    },
    findParentEle(node, target) {
      if(!node) {
        return null
      } else if(node.tagName === target) {
        return node
      }
      return this.findParentEle(node.parentNode, target)
    },
    scrollTo(...args) {
      const bodyWrapper = this.$refs.table?.bodyWrapper;

      if (bodyWrapper) {
        bodyWrapper.scrollTo(...args);
      }
    },
    isShowOverflowTooltip(args = {}) {
      const { column } = args;
      // tooltip 开关是否打开，默认打开
      const { tooltipSwitchOpening = true } = column;
      const excludeTypes = ["input", "template", "split"];
      const isTargetType = !excludeTypes.includes(column.type);

      return tooltipSwitchOpening && (isTargetType || column.showOverflowTooltip);
    },
    tableRowClassName({ row, rowIndex }) {
      let rowClass = this.config.selectMode == 'single' ? 'rowClassNameCursorPoint' : 'rowClassName'
      // if (row[this.rowKey] === this.currentIndex) { // currentIndex变化会引起列表重新渲染，引起卡顿
      //   rowClass += ' hover-row-new';
      // }
      if(this.config.dragRow) {
        rowClass += ' rowClassNameNoSelect'
      }
      if (typeof this.config.rowClassName === "function") {
        const configRowClass = this.config.rowClassName({ row, rowIndex });
        if (typeof configRowClass === "string") {
          rowClass += ` ${configRowClass}`;
        }
      }

      return rowClass
    },
    filterChange(filters) {
      this.$emit('filter-change', filters)
    }
  },
  computed: {
    // ipFormate(v) {
    //   let ipAdress = []
    //   v && v.split('.').forEach(element => {
    //     element = ~~element.toString();
    //     ipAdress.push(element)
    //   });
    //   return v ? ipAdress.join('.') : ''
    // },
    rowKey() {
      return this.config.rowKey != null && this.config.rowKey != '' ? this.config.rowKey : "id";
    },
    actionWidth() {
      let res = 80;
      if (this.config.operation != null) {
        let operation = this.config.operation;

        if (operation.width != null) {
          res = operation.width
        } else {
          if (operation.actions != null && operation.actions.length > 2) {
            res = (35 * operation.actions.length);
          }
        }
      }
      return res;
    },
    limit() {
      if (this.config.selectMode == "single") {
        return 1;
      }
      if (this.config.limit == null) {
        return -1;
      } else {
        return this.config.limit;
      }
    },
    selectable() {
      const ifFunction = typeof this.config.selectable === "function";

      return (...args) => {
        let result = null;

        if (this.disabled) {
          result = false;
        } else {
          if (ifFunction) {
            result = this.config.selectable(...args);
          } else {
            result = true;
          }
        }

        return result;
      };
    },
    rowsActions() {
      const rows = getArray(this.value);
      const rowsActions = rows.map((row, index) =>
        this.activeActions(row, index)
      );
      return rowsActions;
    },
    hasActions() {
      return this.rowsActions.length > 0
        ? this.rowsActions.some((rowActions) => rowActions.length > 0)
        : true;
    },
    hasOperation() {
      return (
        this.forceShowOperation ||
        (this.showOperation &&
          this.config.operation &&
          this.config.operation.actions &&
          this.config.operation.actions.length > 0 &&
          this.hasActions)
      );
    },
  },
  mounted() {
    if (this.config.dragRow) {
      this.rowDrag()
    }
  },
  watch: {
    value: {
      handler(v) {
        if (!this.config.cacheExpandedRows || v == null || v.length === 0) {
          this.expandRowsIns.clear();
        } else if (this.config.cacheExpandedRows) {
          const rows = getArray(v);
          const { defaultExpandAll } = this.config;
          this.expandRowsIns.init({
            rows,
            expandable: defaultExpandAll,
          });

          this.$nextTick(() => {
            v.forEach((row) => {
              const hasRow = this.expandRowsIns.has(row);
              if (hasRow) {
                const expandable = this.expandRowsIns.get(row);
                this.$refs.table.toggleRowExpansion(row, expandable);
              }
            });
          });
        }

        if(v == null) {
          this.tableData = []
          return
        }
        // 相同引用，不更新
        if (this.tableData === v) {
          return;
        }

        this.tableData = v;

        if (this.isUuidAsKey) {
          this.tableData = v.map((row) => {
            const rowKey = this.rowKey || "id";
            row[rowKey] = row[rowKey] || this.$uuid();
            return row;
          });
        }

        if (this.config.selectMode == "multi") {
          const ifFunction = typeof this.config.isSelect === "function";
          const ifSelectableFunction = typeof this.config.selectable === "function";

          if (ifFunction) {
            v.forEach((row) => {
              const ifSelected = Boolean(this.config.isSelect(row));
              this.$nextTick(() => this.$refs.table?.toggleRowSelection(row, ifSelected));
            });
          } else {
            this.selection = [];
          }

          if (ifSelectableFunction) {
            if (v.length === 0) { // 没有数据展示全选checkbox
              this.allSelectable = true;
            } else {
              // 初始值为false，方便计算
              let allSelectable = false;

              v.forEach((row) => {
                const ifItemSelectable = Boolean(this.config.selectable(row));
                allSelectable = allSelectable || ifItemSelectable;
              });

              this.allSelectable = allSelectable;
            }
          }

        } else if (this.config.selectMode == "single") {
          this.selection = null;
          if (this.config.selection != null) {
            this.$refs.table.setCurrentRow(this.config.selection);
          }
        }
        if (this.adaptive) {
          if (this.firstInitValue) {
            this.firstInitValue = false
          } else if (!this.heightWatched) {
            this.heightWatched = true
            this.$nextTick(() => {
              this.watchHeight()
            })
          }
        }

        this.queryIndicatorsOnValueChange();
      },
      immediate: true,
    },
    tableData: {
      handler(v) {
        if (v !== this.value) {
          this.$emit("change", v);
        }
      },
      deep: true,
    },
    "config.selection": {
      handler(v) {
        this.defaultSelection = v;
      }
    }
  },
}
