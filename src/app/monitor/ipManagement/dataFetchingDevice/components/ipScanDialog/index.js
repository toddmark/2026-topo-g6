import { queryIpScan, save } from "./utils/request";

export default {
  name: "IpScanDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      form: {
        enable: false,
      },
      rules: {},
      loading: false,
      cfmBtnLoading: false,
    };
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      this.loading = true;
      const { result } = await queryIpScan();
      this.form.enable = result;
      this.loading = false;
    },
    close() {
      this.$emit("close");
    },
    confirm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return;

        this.cfmBtnLoading = true;

        const { result, message } = await save(this.form);

        this.cfmBtnLoading = false;

        if (result) {
          this.$success("保存成功");
          this.close();
        } else {
          this.$error(message);
        }
      });
    },
  },
};
