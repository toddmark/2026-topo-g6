import MonitorStatusTable from "@/app/components/ip/monitor/statusTable/index.vue";

export default {
  name: "MonitorStatusDialog",
  components: { MonitorStatusTable },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    ip: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      default: "",
    },
    defaultSource: {
      type: String,
      default: "",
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
    loadingChange(value) {
      this.loading = value;
    },
  },
};
