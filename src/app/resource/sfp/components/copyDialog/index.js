import { getDefaultRules } from "./utils/config";
import { save } from "../../utils/request";

export default {
  name: "CopyDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "复制光模块",
    },
    form: {
      type: Object,
      default: () => ({}),
    },
    rules: {
      type: Object,
      default: () => getDefaultRules(),
    },
  },
  data() {
    return {
      loading: false,
      cfmBtnLoading: false,
    };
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

      const data = {
        ...this.form,
      };

      this.cfmBtnLoading = true;

      const { success, message } = await save({ data });

      this.cfmBtnLoading = false;

      if (success) {
        this.$success("复制成功");
        this.$emit("confirm");
      } else {
        this.$errorTip(message);
      }
    },
  },
};
