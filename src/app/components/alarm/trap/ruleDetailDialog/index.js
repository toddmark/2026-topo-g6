import TrapSettingDetail from "@/app/monitor/moSetting/trapSetting/trapSettingDetail.vue";

export default {
  name: "TrapRuleDetailDialog",
  components: {
    TrapSettingDetail,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "Trap规则详情",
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
