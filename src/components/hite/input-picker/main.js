export default {
  name: "HiteInputPicker",
  model: {
    prop: "value",
    event: "change",
  },
  inheritAttrs: false,
  props: {
    value: [String, Number],
    title: {
      type: String,
      default: "",
    },
    useDefaultAppend: {
      type: Boolean,
      default: true,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    editable: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    inputValue: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("change", value);
      },
    },
    disableEdit() {
      return !this.editable;
    },
  },
  methods: {
    handleDefaultAppendClick() {
      this.$emit("clickDefaultAppend");
    },
    handleIptClick() {
      if (this.readonly) {
        return;
      }

      // 如果不可编辑，点击时触发默认值
      if (!this.editable) {
        this.handleDefaultAppendClick();
      }
    },
  },
};
