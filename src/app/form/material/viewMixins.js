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
      console.log("dttt", this.element.name);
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
  },
}
