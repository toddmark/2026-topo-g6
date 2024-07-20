import Compare from "../compare/index.vue";

export default {
  name: "CompareDialog",
  components: { Compare },
  props: {
    dialog: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
