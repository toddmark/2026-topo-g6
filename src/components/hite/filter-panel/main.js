import resourceMeta from '@/app/components/meta/resource/index.vue'
import { dataTool } from 'echarts';

export default {
  name: "HiteFilterPanel",
  components: {
    resourceMeta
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
      required: true
    },
    mode: {
      type: String,
      default: "list"
    },
    headerTitles: {
      type: Array,
      default() {
        return []
      },
      required: false
    },
    columnType: {
      type: String,
      default: 'select'
    },
    levelLimit: {
      type: Number,
      default: 3
    },
    readonly: {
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
      this.currentValue = this.walk(this.value, 1);
      this.computeLevelObj(this.currentValue.filters)
    }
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
    columnChange(val, data) {
      data.params = null;
      for (let col of this.columns) {
        let v = col.value;
        if(col.name != null){
          v = col.name;
        }
        if (v === val) {
      console.log(col)
          let type = this.__parseColumnType(col);
          console.log(col)
          if (type) {
            this.$set(data, 'type', type)
            // if (type === 'enum') {
            //   this.$set(data, 'enum', col.enum)
            //   break
            // } else if (type === 'meta') {
            //   this.$set(data, 'type', 'meta')
            //   this.$delete(data, 'enum')
            //   break
            // } else if (type === 'IP') {
            //   this.$set(data, 'type', 'IP')
            //   this.$delete(data, 'IP')
            //   break
            // } else if (type === 'Boolean') {
            //   this.$set(data, 'type', 'boolean')
            //   this.$delete(data, 'type')
            //   this.$delete(data, 'enum')
            //   break
            // } else {
            //   this.$delete(data, 'type')
            //   this.$delete(data, 'enum')
            // }
          } else {
            // this.$delete(data, 'type')
            // this.$delete(data, 'enum')
          }
          break
        }
      }
    },
    addFilter(data, level) {
      this.cIndex++;
      let index = this.cIndex;
      if (data.filters == null) {
        data.filters = [];
      }
      data.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND", index: index, level: level + 1, filters: [] });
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
            lastCondition = filter.condition == "AND"? "且":"或";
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
    }
  },
  watch: {
    currentValue: {
      handler(val) {
        this.levelData = {}
        this.computeLevelObj(val.filters)
        this.$emit("change", val);
      },
      deep: true
    },
    // columns: {
    //   handler(val) {
    //     this.currentValue.filters.column = val
    //   },
    //   deep: true
    // }
  },
  computed: {
    expressionShow() {
      return this.calExpression(this.currentValue.filters, 1);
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
    }
  }
}
