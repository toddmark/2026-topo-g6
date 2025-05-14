export default {
  name: "ClassCheckboxGroup",
  props: {
    value: {
      type: Object,
      default: () => ({}),
    },
    options: {
      type: Array,
      default: () => [],
    },
  },
  methods: {
    handleOptClick({ option }) {
      this.value[option.value] = !this.value[option.value];
    },
  },
};
