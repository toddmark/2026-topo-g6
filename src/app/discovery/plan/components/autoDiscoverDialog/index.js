import discoveryService from "@/api/discovery/discover.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";

export default {
  name: "AutoDiscoveryDialog",
  components: {
    samplingSelect,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    id: {},
  },
  data() {
    return {
      form: {
        samplingAppId: null,
      },
      rules: {},
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    startPlan() {
      const params = {
        id: this.id,
        samplingAppId: this.form.samplingAppId,
      };

      discoveryService
        .start(params)
        .then((res) => {
          if (res.status == 200) {
            this.close();
            this.$success("启动成功");
            this.$toPage({
              name: "discoveryRecordDetail",
              params: { id: res.data },
            });
          } else {
            this.$error("启动失败", res);
          }
        })
        .catch((err) => {
          this.$error("启动失败", err);
        });
    },
  },
};
