export default {
  name: "HiteFilterPanel",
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
    }
  },
  created() {
    if (this.value == null || !this.value.filters) {
      this.currentValue = { filters: [] };
    }else{
      this.currentValue = this.walk(this.value);
    }
  },
  mounted() {
  },
  methods: {
    walk(data){
      data.index = this.cIndex;
      this.cIndex ++;
      if(data.filters != null && data.filters.length > 0){
        for(let f of data.filters){
          this.walk(f);
        }
      }
      return data;
    },
    addFilter(data) {
      this.cIndex++;
      let index = this.cIndex;
      if (data.filters == null) {
        data.filters = [];
      }
      data.filters.push({ column: "", comparison: "eq", params: "", condition: "and", index: index, filters: [] });
    },
    deleteFilter(node, data) {
      const parent = node.parent;
      const children = parent.childNodes;
      const index = children.findIndex(d => d.id === node.id);
      children.splice(index, 1);
    },
    calExpression(filters, level) {
      let res = "";
      if(filters != null && filters.length > 0){
        if(this.level < level) {
          this.level = level
        }
        let lastCondition = "and";
        for(let filter of filters){
          let section = this.aliasMap[filter.index];
          if(section != ""){
            if(res == ""){
              res = section;
            }else{
              res = res + " " + lastCondition + " " + section;
            }
            lastCondition = filter.condition;
            let childExpression = this.calExpression(filter.filters, level+1);
            if(childExpression != ""){
              res = res + " " + lastCondition + " (" + childExpression + ")";
            }
          }
        }
      }
      return res;
    },
  },
  watch: {
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      }
    }
  },
  computed: {
    expressionShow() {
      return this.calExpression(this.currentValue.filters, 1);;
    }
  }
}
