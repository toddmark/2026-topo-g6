import ResourceMeta from "@/app/components/meta/resource/index.vue";
import {
  getFormRules,
  opcuaSecurityPolicies,
  opcuaMessageSecurityModes,
  opcuaAuthTypes,
} from "./utils/config";

export default {
  name: "opcua",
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
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes,
      opcuaAuthTypes,
    };
  },
  computed: {
    ifOpcuaAuthTypeAccount() {
      return this.form.parameters.opcuaAuthType === 2;
    },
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
  },
  watch: {
    credRoles() {
      this.rules = this.getRules();
    },
  },
  created() {
    this.rules = this.getRules();
  },
  methods: {
    validate(cb) {
      this.$refs.form.validate(cb);
    },
    opcuaSecurityPolicyChange(val) {
      if (val === "None") {
        this.opcuaMessageSecurityModes = [{ value: 1, label: "无" }];
        this.form.parameters.opcuaMessageSecurityMode = 1;
      } else {
        this.opcuaMessageSecurityModes = [
          { value: 2, label: "仅签名" },
          { value: 3, label: "签名且加密" },
        ];
        this.form.parameters.opcuaMessageSecurityMode = 3;
      }

      this.$nextTick(() => {
        this.$refs.form.clearValidate();
      });
    },
    opcuaAuthTypeChange(val) {
      if (val !== 2) {
        //不是用户密码模式，则删除用户密码
        this.$set(this.form.parameters, "username", null);
        this.$set(this.form.parameters, "password", null);
      }
    },
    protocolChange(val) {
      this.$emit("protocol-change", val);
    },
    getRules() {
      const { isConditionsRequired } = this;

      return this.ifDetailMode
        ? {}
        : getFormRules({ isConditionsRequired });
    },
  },
};
