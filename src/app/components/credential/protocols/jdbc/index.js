import ResourceMeta from "@/app/components/meta/resource/index.vue";
import { getFormRules } from "./utils/config";

export default {
  name: "jdbc",
  components: { ResourceMeta },
  props: {
    form: {
      type: Object,
      default: () => ({}),
    },
    resourceMetaRoot: {
      type: String,
      default: "Resource",
    },
    ifAddMode: {
      type: Boolean,
      default: false,
    },
    ifEditMode: {
      type: Boolean,
      default: false,
    },
    ifDetailMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      rules: this.ifDetailMode ? {} : getFormRules(),
    };
  },
  computed: {
    inputPlaceholder() {
      return this.ifDetailMode ? "" : "请输入";
    },
    selectPlaceholder() {
      return this.ifDetailMode ? "" : "请选择";
    },
  },
  created() {
    this.handleResourceChange(this.form.parameters.resource);
  },
  methods: {
    validate(cb) {
      this.$refs.form.validate(cb);
    },
    protocolChange(val) {
      this.$emit("protocol-change", val);
    },
    handleResourceChange(val) {
      const requiredVals = ["oracle"];

      // 如果是oracle，必填
      if (requiredVals.includes(val)) {
        this.rules["parameters.database"] = [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ];
      } else {
        // 如果不是oracle，非必填
        this.rules["parameters.database"] = [
          {
            required: false,
            message: "不能为空",
            trigger: "change",
          },
        ];
        // 如果不是oracle数据库，清除数据库必填校验
        this.$refs.form.clearValidate("parameters.database");
      }
    },
  },
};
