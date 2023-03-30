export default {
  data() {
    return { 
      dirty: false
    };
  },
  watch: {
    row: {
      handler(val) {
        if(this.setValue != null){
          this.setValue();
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    setDirty(){
      this.$pageDirty = true;
      this.$emit("dirty", true);
    },
    label(){
      return this.element.label;
    },
    localReadonly() {
      return this.element.readonly || this.readonly;
    },
    getCellValue(row, name, defaultValue) {
      try {
        let result = eval("row." + name);
        if (result != null) {
          return result;
        }
      } catch (ex) {
        console.log(ex);
      }
      return defaultValue;
    },
  }
}
