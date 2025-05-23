import { queryDashboardById, editDashboard } from "./utils/request";

export default {
  name: "NameKeyDialog",
  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "修改name",
    },
    id: {
      type: [String, Number],
      default: "",
    },
  },
  data() {
    return {
      form: {
        id: null,
        name: "",
      },
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      cfmBtnLoading: false,
      loading: false,
    };
  },
  created() {
    this.queryDashboardById();
  },
  methods: {
    async queryDashboardById() {
      this.loading = true;
      const { success, data, message } = await queryDashboardById(this.id);
      this.loading = false;

      if (!success) {
        this.close();
        return this.$errorTip(message);
      }

      this.form = data;
    },
    close() {
      this.$emit("close");
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async editDashboard() {
      const valid = await this.validate();

      if (!valid) return;

      this.cfmBtnLoading = true;
      const { success, message } = await editDashboard(this.form);
      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.$emit("success");
      } else {
        this.$errorTip(message);
      }
    },
  },
};
