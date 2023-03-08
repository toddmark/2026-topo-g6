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
      aliasMap: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      defaultProps: { children: 'filters' }
    }
  },
  created() {
    if (this.value == null) {
      this.currentValue = { name: "", condition: 'and', params: "", filters: [] };
    }
  },
  mounted() {
  },
  methods: {
    addFilter(data) {
      this.cIndex++;
      let index = this.cIndex;
      if (data.filters == null) {
        data.filters = [];
      }
      let sc = data.filters.length != 0;
      data.filters.push({ column: "", comparison: "eq", params: "", condition: "and", index: index, sc: sc, filters: [] });
    },
    deleteFilter(node, data) {
      const parent = node.parent;
      const children = parent.data.children || parent.data;
      const index = children.findIndex(d => d.index === data.index);
      children.splice(index, 1);
      if (children.length > 0) {
        children[0].sc = false;
      }
    },
    calExpression(filters) {
      if (filters == null || filters.length == 0) {
        return "";
      }
      let res = "";
      for (let filter of filters) {
        let alias = this.aliasMap[filter.index];
        if (res == "") {
          res = alias;
        } else {
          res = res + " " + filter.condition + " " + alias;
        }
      }
      return "( " + res + " )";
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
      debugger;
      return this.calExpression(this.currentValue.filters);
    }
  }
}
