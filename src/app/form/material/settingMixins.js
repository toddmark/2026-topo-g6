export default {
  data() {
    return {
      // activeNames: ["display", "data"]
    };
  },
  watch: {
  },
  methods: {
    onPropertyChange(val, property){
      if(this.element.id == null){
        this.element.label = property.label
      }
    }
  }
}
