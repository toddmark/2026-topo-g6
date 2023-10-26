export default {
  data() {
    return {
    };
  },
  watch: {
  },
  methods: {
    onPropertyChange(val, property){
      if(this.element.id == null){
        this.element.label = property.label
      }
      if(property.notNull == true){
        this.element.parameters.required = true;
      }
    }
  }
}
