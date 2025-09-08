import ResourceMeta from "@/app/components/meta/resource/index.vue";
import { getFormRules } from "./utils/config";

export default {
  name: "http",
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
      locationVisible:false,
      rules: null,
    };
  },
  created() {
    // 初始化时判断
    if (this.form.parameters.resource === 'Nginx' || this.form.parameters.resource === 'ApacheHttpServer') {
      this.locationVisible = true
    }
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
    protocolChange(val) {
      this.$emit("protocol-change", val);
    },
    getRules() {
      const { isConditionsRequired } = this;

      return this.ifDetailMode
        ? {}
        : getFormRules({ isConditionsRequired });
    },
    resourceChange(val) {
      if(val === 'Nginx' || val  === 'ApacheHttpServer') {
        this.locationVisible = true;
      } else {
        this.locationVisible = false;
      }
    }
  },
};
