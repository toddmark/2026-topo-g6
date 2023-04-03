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
    localHidden() {
      if(this.hidden == true){
        return true;
      }

      if(this.element.hidden == true){
        return true;
      }
      return false;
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
  },
}
