export default {
  data() {
    return {
    };
  },
  watch: {
  },
  methods: {
    onChoose(evt) {
        let selectIndex = evt.oldIndex;
        let item = this.element.children[selectIndex];
        this.$emit('select', item);
    },
    onSelect(element){
      this.$emit('select', element);
    }
  },
  computed: {
    designerOptions() {
      return {
        animation: 0,
        ghostClass: "ghost",
        group: {
          name: "designer",
          put: ["warehouse", "designer"]
        }
      };
    },
  },
}
