import metaResource from "@/app/components/meta/resource/index.vue";
import { copyAlarmRule, queryTempOptions } from "./utils/request";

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
      form: {
        id: null,
        label: "",
        resourceClass: "",
        templates: [],
      },
      rules: {
        resourceClass: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        templates: [
          {
            required: true,
            type: "array",
            message: "不能为空",
            trigger: "change",
          },
        ],
      },
      templateOptions: [],
    };
  },
  computed: {
    title() {
      return this.label ? `复制告警规则[${this.label}]` : "复制告警规则";
    },
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        this.setDefaultTemplates({ resourceClass: val });
      },
      immediate: true,
    },
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.form.label = this.label;
      this.form.id = this.id;
      this.form.resourceClass = this.resourceClass;
      this.form.template = [];
    },
    async setDefaultTemplates(args = {}) {
      const { resourceClass } = args;

      await this.queryTempOptions({ resourceClass });

      this.form.templates = this.templateOptions.map((opt) => opt.value);
    },
    async queryTempOptions(args = {}) {
      const { resourceClass } = args;

      if (!resourceClass) {
        this.templateOptions = [];
        return;
      }

      const { success, data, message } = await queryTempOptions({
        resourceClass,
      });

      if (success) {
        this.templateOptions = data;
      } else {
        this.$errorTip(message);
      }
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
        toTemplateIds: this.form.templates,
        label: `${this.label}_复制`,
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
