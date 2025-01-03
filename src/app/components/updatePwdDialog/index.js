import { getDefaultForm, getRules } from "./utils/config";

export default {
  name: "UpdatePwdDialog",
  props: {
    title: {
      type: String,
      default: "修改密码",
    },
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    cfmBtnLoading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      form: getDefaultForm(),
      rules: getRules({ vm: this }),
    };
  },
  watch: {
    data: {
      handler(val) {
        this.form = val;
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async confirm() {
      const valid = await this.validate();
      if (!valid) return;

      const form = JSON.parse(JSON.stringify(this.form));
      this.$emit("confirm", { form });
    },
  },
};
