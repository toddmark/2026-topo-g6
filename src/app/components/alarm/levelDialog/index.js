import AlarmInput from "@/app/components/alarm/input";

export default {
  name: "AlarmLevelDialog",
  components: {
    AlarmInput,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    title: {
      type: String,
      default: "修改告警名称",
    },
    cfmBtnLoading: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      form: {
        level: 0,
      },
      rules: {
        level: [{ required: true, message: "不能为空", trigger: "change" }],
      },
    };
  },
  watch: {
    data: {
      handler(val) {
        this.form = JSON.parse(JSON.stringify(val));
      },
      immediate: true,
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
    async save() {
      const valid = await this.validate();

      if (!valid) return;

      const { form } = this;
      this.$emit("save", { form: JSON.parse(JSON.stringify(form)) });
    },
  },
};
