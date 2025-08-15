import { getObject } from "@/utils/index";
import resourceMeta from '@/app/components/meta/resource/index.vue'
import indicatorItem from '@/app/components/indicator/cascader/index.vue'
import paramsBox from './components/paramsBox/index.vue'
import { SAMPLING_VALUE } from "./components/utils/config";

export default {
  name: "HiteFilterPanel",
  components: {
    resourceMeta,
    indicatorItem,
    paramsBox,
  },
  model: {
    prop: 'value',
    event: "change"
  },
  props: {
    value: {
      type: Object
    },
    columns: {
      type: Array,
      default() {
        return []
      },
    },
    columnType: {
      type: String,
      default: "select"
    },
    indicatorLimit: {
      type: Object
    },
    meta: {
      type: String,
      default: ""
    },
    headerTitles: {
      type: Array,
      default() {
        return []
      },
      required: false
    },
    headerTitlesMap: {
      type: Object,
      default() {
        return {};
      },
    },
    levelLimit: {
      type: Number,
      default: 1
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      }
    },
    useParamsSelect: {
      type: Boolean,
      default: false,
    },
    resourceClass: {
      type: String,
      default: "",
    },
    indicator: {
      type: Object,
      default: () => ({}),
    },
    forceShowHeader: {
      type: Boolean,
      default() {
        return false;
      }
    },
  },
  data() {
    return {
      currentValue: null,
      showExpression: "",
      cIndex: -1,
      aliasMap: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
      defaultProps: { children: 'filters' },
      level: 1,
      levelData: {}
    }
  },
  created() {
    if (this.value == null || !this.value.filters) {
      this.currentValue = { filters: [] };
    } else {
      this.currentValue = this.walk(JSON.parse(JSON.stringify(this.value)), 1);
      this.computeLevelObj(this.currentValue.filters)
    }

    this.setColumnInFilter();
  },
  mounted() {
  },
  methods: {
    walk(data, level) {
      data.index = this.cIndex;
      this.cIndex++;
      if (data.filters != null && data.filters.length > 0) {
        for (let f of data.filters) {
          f.level = level
          this.walk(f, level + 1);
        }
      }
      return data;
    },
    unwalk(data){
      ["index","$$column","level"].forEach(p=>{
        delete data[p];
      });
      if(data.filters && data.filters.length){
        data.filters.forEach(filter=>this.unwalk(filter));
      }
      return data;
    },
    columnChange(val, data) {
      data.params = null;
      let $$column = null;
      if(this.columnType == "select"){
        for (let col of this.columns) {
          let v = col.value;
          if (col.name != null) {
            v = col.name;
          }
          if (v === val) {
            this.__translateColumn(col);
            $$column = col.$$column;
            break
          }
        }
      }
      if($$column == null){
        $$column = {type: "STRING"};
      }
      this.$set(data, "$$column", $$column);
    },
    indicatorLoad(data, params){
      if(params != null && params.item != null){
        let col = JSON.parse(JSON.stringify(params.item));
        this.__translateColumn(col);
        this.$set(data, "$$column", col.$$column);
      }
    },
    indicatorChange(data) {
      data.params = null;
      data.compareType = null;
    },
    addFilter(data, level) {
      this.cIndex++;
      let index = this.cIndex;
      if (data.filters == null) {
        data.filters = [];
      }
      data.filters.push({ column: "", comparison: "", params: "", condition: "AND", index: index, level: level + 1, filters: [] , $$column : {type: "STRING"}});
    },
    deleteFilter(node, data) {
      if (this.levelData[data.level].includes(data.index)) {
        this.levelData[data.level].splice(this.levelData[data.level].findIndex(item => item === data.index), 1)
        this.$set(this.levelData, data.level, this.levelData[data.level])
      }
      this.$refs.tree.remove(node)
    },
    calExpression(filters, level) {
      let res = "";
      if (filters != null && filters.length > 0) {
        if (this.level < level) {
          this.level = level
        }
        let lastCondition = "且";
        for (let filter of filters) {
          let section = this.aliasMap[filter.index];
          if (section != "") {
            if (res == "") {
              res = section;
            } else {
              res = res + " " + lastCondition + " " + section;
            }
            lastCondition = filter.condition == "AND" ? "且" : "或";
            let childExpression = this.calExpression(filter.filters, level + 1);
            if (childExpression != "") {
              res = res + " " + lastCondition + " ( " + childExpression + " )";
            }
          }
        }
      }
      return res;
    },
    computeLevelObj(datas) {
      if (datas && datas.length > 0) {
        for (let data of datas) {
          if (!this.levelData[data.level]) {
            this.$set(this.levelData, data.level, [])
          }
          if (!this.levelData[data.level].includes(data.index)) {
            this.levelData[data.level].push(data.index)
            this.$set(this.levelData, data.level, this.levelData[data.level])
          }
          if (data.filters && data.filters.length > 0) {
            this.computeLevelObj(data.filters)
          }
        }
      }
    },
    setColumnInFilter() {
      const val = this.columns;

      if(this.columnType == "select"){
        this.currentValue.filters.forEach(data => {
          let $$column = null;
          for (let col of val) {
            let v = col.value;
            if (col.name != null) {
              v = col.name;
            }
            if (v === data.column) {
              this.__translateColumn(col);
              $$column = col.$$column;
              break
            }
          }
          if($$column == null){
            $$column = {type: "STRING"};
          }
          this.$set(data, "$$column", $$column);
        })
      }
    },

    getThresholdSourceValue(args = {}) {
      const { data = {} } = args;
      const { compareType } = data;

      // 展示“阈值来源”，默认是采集值
      return compareType || SAMPLING_VALUE;
    },

    filterSystemComparison(type) {
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      let options = dictionaryCache['system_comparison'].options;

      if (!type || type !== "NUMBER") {
        const excludeSigns = ["GT", "LT", "GE", "LE", "BT"];
        options = options.filter((option) => !excludeSigns.includes(option.value));
      }

      // 非多实例指标去掉 “存在”、“不存在” 比较符
      if (!this.isCollectionType) {
        const excludeSigns = ["EXIT", "NOT_EXIT"];
        options = options.filter((option) => !excludeSigns.includes(option.value));
      }

      return options;
    },

    filterNumberComparison() {
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      let options = dictionaryCache['number_comparison'].options;

      // 排除的指标类型，进程列表、CPU使用率
      const excludeIndicatorNames = ["cs_process", "host_cpus"];
      const isExcludeIndicator = excludeIndicatorNames.includes(this.indicator.name);
      // 非多实例指标(即单实例指标) 或 排除的指标类型，去掉 “存在”、“不存在” 比较符
      if (!this.isCollectionType || isExcludeIndicator) {
        const excludeSigns = ["EXIT", "NOT_EXIT"];
        options = options.filter((option) => !excludeSigns.includes(option.value));
      }

      return options;
    },
  },
  watch: {
    currentValue: {
      handler(val) {
        this.levelData = {}
        this.computeLevelObj(val.filters)
        let changed = this.unwalk(JSON.parse(JSON.stringify(val)));
        if(JSON.stringify(this.value)!==JSON.stringify(changed)) {
          const val = this.unwalk(changed);
          this.$emit("change", val);
          this.dispatch('ElFormItem', 'el.form.change', [val]);
        }
      },
      deep: true
    },
    columns: {
      handler() {
        this.setColumnInFilter();
      },
      deep: true,
    }
  },
  computed: {
    expressionShow() {
      return this.calExpression(this.currentValue.filters, 1);
    },
    // 指标是否是多实例
    isCollectionType() {
      return this.indicator.type === "collection";
    },
    showHeader() {
      return !!this.headerTitles && this.headerTitles.length > 0
    },
    showRelation() {
      const levelKeys = Object.keys(this.levelData)
      if (!levelKeys || levelKeys.length === 0) {
        return false
      }
      for (const k of levelKeys) {
        if (this.levelData[k] && this.levelData[k].length > 1) {
          return true
        }
      }
      return false
    },
    unitOptions() {
      return this.columns.map((item) => {
        return {
          label: item.unit || '--',
          value: item.name,
        };
      });
    },
  }
}
