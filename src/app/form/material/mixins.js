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
      if(this.element != null && this.element.style != null){
        return this.element.style;
      }
      return {};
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
      return Object.assign(this.form.parameters, this.element.parameters);
    },
    labelWidth() {
      let params = this.localParameters;
      return (params.labelWidth == null ? 120:params.labelWidth) + "px";
    },
  },
}
