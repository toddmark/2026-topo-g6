import { generateToken } from "@/app/dev/appAccount/utils/request";
import handleClipboard from "@/utils/clipboard";

export default {
  name: "GenerateTokenDialog",
  props: {
    title: {
      type: String,
      default: "生成TOKEN",
    },
    visible: {
      type: Boolean,
      default: false,
    },
    id: {
      type: [String, Number],
      default: "",
    },
  },
  data() {
    return {
      token: "",
    };
  },
  created() {
    this.generateToken();
  },
  methods: {
    close() {
      this.$emit("close");
    },
    copyToken(event) {
      handleClipboard(this.token, event);
      this.close();
    },
    async generateToken() {
      this.loading = true;

      const { success, token } = await generateToken({ id: this.id });

      this.loading = false;

      if (!success) {
        return this.$errorTip("生成TOKEN失败: " + token);
      }

      this.token = token;
    },
  },
};
