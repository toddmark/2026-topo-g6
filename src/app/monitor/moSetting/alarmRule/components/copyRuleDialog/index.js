import metaResource from "@/app/components/meta/resource/index.vue";
import { copyAlarmRule } from "./utils/request";

export default {
  name: "CopyRuleDialog",
  components: {
    metaResource,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: "",
    },
    id: {
      type: Number,
      default: null,
    },
    resourceClass: {
      type: String,
      default: "",
    },
    configResourceClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      form: {},
      rules: {
        resourceClass: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
    };
  },
  computed: {
    title() {
      return this.label ? `复制告警规则[${this.label}]` : "复制告警规则";
    },
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        label: this.label,
        id: this.id,
        resourceClass: this.resourceClass,
      };
    },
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

      const params = {
        fromDetectorIds: [this.form.id],
        toClass: this.form.resourceClass,
      };

      this.loading = true;

      const { success, message } = await copyAlarmRule(params);

      this.loading = false;

      if (success) {
        this.$message({
          message: "复制成功",
          type: "success",
        });
        this.close();
      } else {
        this.$errorTip(`复制失败:${message}`);
      }
    },
  },
};
