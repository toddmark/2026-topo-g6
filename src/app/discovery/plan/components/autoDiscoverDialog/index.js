import discoveryService from "@/api/discovery/discover.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import { getResultCfg } from "./utils/config";

export default {
  name: "AutoDiscoveryDialog",
  components: {
    samplingSelect,
    ResultDialog,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    id: {},
    useDialog: {
      type: Boolean,
      default: true,
    },
  },
  watch: {
    visible: {
      handler(val) {
        this.innerVisible = val;
      },
      immediate: true,
    },
  },
  data() {
    return {
      innerVisible: false,
      form: {
        samplingAppId: null,
      },
      rules: {},
      resultCfg: getResultCfg(),
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = getResultCfg();
      this.close();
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
            this.$success("启动成功");
            this.innerVisible = false;

            if (this.useDialog) {
              this.openResultDialog({ id: res.data });
            } else {
              this.$toPage({ name: "discoveryRecordDetail", params: { id: res.data } });
              this.close();
            }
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
