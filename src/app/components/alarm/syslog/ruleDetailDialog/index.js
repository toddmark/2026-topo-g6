import SyslogSettingDetail from "@/app/monitor/moSetting/syslogSetting/syslogSettingAddOrEdit.vue";

export default {
  name: "SyslogRuleDetailDialog",
  components: {
    SyslogSettingDetail,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "Syslog规则详情",
    },
    form: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      loading: false,
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
