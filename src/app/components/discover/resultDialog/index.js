import discoveryRecordDetail from "@/app/discovery/record/detail.vue";
import discoveryService from "@/api/discovery/discover.js";

export default {
  name: "ResultDialog",
  components: { discoveryRecordDetail },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "资源刷新",
    },
    id: {},
    paramsDlgDisabled: {
      type: Boolean,
      default: true,
    },
    disableMap: {
      type: Object,
      default: () => ({
        importMode: true,
        method: true,
        depthLimit: true,
        ipRanges: true,
        topologyList: true,
      }),
    },
    hideMap: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      recordStatus: "",
    };
  },
  methods: {
    close() {
      return this.$emit("close");
    },
    recordStatusChange(val) {
      this.recordStatus = val;
    },
    stop() {
      discoveryService
        .stop(this.id)
        .then((res) => {
          if (res.status == 200) {
            this.$refs.discoveryRecordDetail?.load();
            this.$success("中止成功");
          } else {
            this.$errorTip("中止失败:" + res.message + "，请到发现结果列表页中查看此次发现信息");
            this.close();
          }
        })
        .catch((err) => {
          this.$errorTip("中止失败:" + err);
        });
    },
  },
};
