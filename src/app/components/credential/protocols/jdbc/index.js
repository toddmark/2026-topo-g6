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
    // 创建访问凭据时账户的角色
    credRoles: {
      type: Array,
      default () {
        return this.$store.getters.roles;
      },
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
      rules: null,
      requiredVals: ["oracle"],
    };
  },
  computed: {
    inputPlaceholder() {
      return this.ifDetailMode ? "" : "请输入";
    },
    selectPlaceholder() {
      return this.ifDetailMode ? "" : "请选择";
    },
    ifLikeAdministrator() {
      const hasAdminRole = this.credRoles.some((role) => {
        return ["administrator", "cmdbAdmin"].includes(role);
      });
      return hasAdminRole;
    },
    isConditionsRequired() {
      return !this.ifLikeAdministrator;
    },
    isDatabaseRequired() {
      return this.requiredVals.includes(this.form.parameters.resource);
    },
  },
  watch: {
    credRoles() {
      this.rules = this.getRules();
    },
  },
  created() {
    this.handleResourceChange(this.form.parameters.resource);
    this.rules = this.getRules();
  },
  methods: {
    validate(cb) {
      this.$refs.form.validate(cb);
    },
    protocolChange(val) {
      this.$emit("protocol-change", val);
    },
    getRules() {
      const { isConditionsRequired, isDatabaseRequired } = this;

      return this.ifDetailMode
        ? {}
        : getFormRules({ isConditionsRequired, isDatabaseRequired });
    },
    handleResourceChange() {
      this.rules = this.getRules();
      this.$nextTick(() => {
        this.$refs.form.clearValidate();
      });
    },
  },
};
