export default {
  data() {
    return {
    };
  },
  watch: {
  },
  methods: {
    onSelect(element){
      this.$emit("select", element);
    }
  },
  
}
