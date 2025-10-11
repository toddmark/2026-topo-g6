import {
  snmp2SnmpVersion,
  securityOpts,
  authTypeOpts,
  privTypeOpts,
  getFormRules,
} from "./utils/config";

export default {
  name: "snmp",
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
      snmp2SnmpVersion,
      securityOpts,
      authTypeOpts,
      privTypeOpts,
    };
  },
  computed: {
    ifV1() {
      return this.form.parameters.snmpVersion === "1";
    },
    ifV2() {
      return this.form.parameters.snmpVersion === "2c";
    },
    ifV3() {
      return this.form.parameters.snmpVersion === "3";
    },
    ifAuthPriv() {
      return this.form.parameters.security === 3;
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
    snmpVersionChange(val) {
      this.form.parameters = {
        snmpVersion: val,
      };

      this.$nextTick(() => {
        this.$refs.form.clearValidate();
      });
    },
    validate(cb) {
      this.$refs.form.validate(cb);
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
