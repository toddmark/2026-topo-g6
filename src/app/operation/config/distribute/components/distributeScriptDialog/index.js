import { getSendScriptDialog } from "../../utils/config";
import { requestDialogResourceList } from "../../utils/request";
import SelectResource from "./components/selectResource/index.vue";
import UploadScript from "./components/uploadScript/index.vue";
import ValidateConfig from "./components/validateConfig/index.vue";
import DistributeScript from "./components/distributeScript/index.vue";
import DistributeResult from "./components/distributeResult/index.vue";
import { getDistributeScriptSteps } from "./utils/config";

export default {
  name: "DistributeScriptDialog",
  components: {
    SelectResource,
    UploadScript,
    ValidateConfig,
    DistributeScript,
    DistributeResult,
  },
  props: {
    dialog: {
      type: Object,
      default: () => getDistributeScriptDialog(),
    },
  },
  data() {
    return {
      activeStep: 0,
      steps: getDistributeScriptSteps(),
      loading: false,
      resourceList: [],
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    prev() {
      this.activeStep--;
    },
    next() {
      const currentActiveStep = this.activeStep;
      const prevData = this.steps[currentActiveStep].data;
      this.activeStep++;
      const nextActiveStep = this.activeStep;
      this.steps[nextActiveStep].data.resourceList = JSON.parse(
        JSON.stringify(
          prevData.resourceList.filter((item) => item.channelSuccess)
        )
      );

      if (currentActiveStep > 0) {
        this.steps[nextActiveStep].data.script = prevData.script;
      }
    },
  },
};
