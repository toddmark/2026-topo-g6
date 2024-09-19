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
        status: "OFF",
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
      const { result } = await queryIpScan({ vm: this });
      this.form.status = result;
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
