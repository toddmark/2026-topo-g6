export default {
  name: "DetailBtn",
  props: {
    title: {
      type: String,
      default: "",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },
  computed: {
    cls() {
      return {
        iconfont: true,
        "open-dialog-icon": true,
        "open-dialog-icon__disabled": this.disabled,
      };
    },
  },
  methods: {
    handleClick() {
      if (this.disabled) return;
      this.$emit("click");
    },
  },
};
