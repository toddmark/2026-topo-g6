
export default {
  data() {
    return {
      propertyValue: null,
      dirty: false
    };
  },
  watch: {
  },
  methods: {
    setDirty(){
      this.$pageDirty = true;
      this.$emit("dirty", true);
    },
    initPropertyValue(val){
      if(this.element.property != null && this.element.property != ""){
        this.propertyValue = val;
        this.onDataChange(val);
      }
    },
    onChange(val){
      this.setDirty();
      this.$emit("change", val);
    }
  },
  computed: {
    localStyle() {
      const style = (this.element?.type === 'group' && this.element?.sibIndex > 0) ? { 'margin-top': '7px'} : { 'margin-top': '2px'};
      if(this.element != null && this.element.style != null){
        return Object.assign(style, this.element.style);
      }
      return style;
    },
    localReadonly() {
      if(this.readonly == true){
        return true;
      }

      if(this.element.readonly == true){
        return true;
      }
      return false;
    },
    localParameters() {
      let params = JSON.parse(JSON.stringify(this.form.parameters));
      params = Object.assign(params, this.element.parameters);
      return params;
    },
    label(){
      if(this.labelPosition == "hidden"){
        return "";
      }else{
        return this.element.label;
      }
    },
    labelPosition() {
      let params = this.localParameters;
      return (params.labelPosition == null ? 'right':params.labelPosition);
    },
    labelWidth() {
      let params = this.localParameters;
      let width = (params.labelWidth == null ? 120:params.labelWidth) + "px";
      if(this.labelPosition == "hidden"){
        width = "10px";
      }
      return width;
    },
  },
}
