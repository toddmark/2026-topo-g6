export default {
  data() {
    return {
      propertyValue: null,
      dirty: false
    };
  },
  watch: {},
  methods: {
    setDirty() {
      this.$pageDirty = true;
      this.$emit("dirty", true);
    },
    initPropertyValue(val) {
      if (this.element.property != null && this.element.property != "") {
        this.propertyValue = val;
        this.onDataChange(val);
      }
    },
    onChange(val) {
      this.setDirty();
      this.$emit("change", val);
    }
  },
  computed: {
    localStyle() {
      let style = {};
      //处理"组"的margin样式
      if (this.element?.type === 'group') {
        //当为顶级组件或者为tabs组件内的顶级组件时，首个margin-top为0，非首个margin-top为7px
        if (!this.element.parent || this.element.parent.type === 'tab') {
          style["margin-top"] = this.element.sibIndex > 0 ? "7px" : "0px";
          //当为栅格内的顶级组件时
        } else if (this.element.parent.type === 'row') {
          //如果父级不是首个元素，则margin-top为7px; 否则首行margin-top为0，非首行margin-top为7px
          if (this.element.parent.sibIndex > 0) {
            style["margin-top"] = "7px";
          }else{
            style["margin-top"] = this.element.sibIndex > (this.element.parent.parameters?.columns === 2 ? 1 : 0) ? "7px" : "0px";
          }
          //如果是1行2列，左侧的margin-right为3px，右侧的margin-left为3px
          if (this.element.parent.parameters?.columns === 2) {
            style["margin-left"] = this.element.sibIndex % 2 === 0 ? "0" : "3px";
            style["margin-right"] = this.element.sibIndex % 2 === 0 ? "3px" : "0";
          }
        }
      }

      if (this.element != null && this.element.style != null) {
        return Object.assign(style, this.element.style);
      }
      return style;
    },
    localReadonly() {
      if (this.readonly == true) {
        return true;
      }

      if (this.element.readonly == true) {
        return true;
      }
      return false;
    },
    localParameters() {
      let params = JSON.parse(JSON.stringify(this.form.parameters));
      params = Object.assign(params, this.element.parameters);
      return params;
    },
    label() {
      if (this.labelPosition == "hidden") {
        return "";
      } else {
        return this.element.label;
      }
    },
    labelPosition() {
      let params = this.localParameters;
      return (params.labelPosition == null ? 'right' : params.labelPosition);
    },
    labelWidth() {
      let params = this.localParameters;
      let width = (params.labelWidth == null ? 120 : params.labelWidth) + "px";
      if (this.labelPosition == "hidden") {
        width = "10px";
      }
      return width;
    },
  },
}
