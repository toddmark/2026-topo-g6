import SelectResource from "./components/selectResource/index.vue";
import UploadFile from "./components/uploadFile/index.vue";
import ExecRestore from "./components/execRestore/index.vue";
import RestoreResult from "./components/restoreResult/index.vue";
import { getDistributeScriptSteps } from "./utils/config";

export default {
  name: "DistributeScriptDialog",
  components: {
    SelectResource,
    UploadFile,
    ExecRestore,
    RestoreResult,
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

      if (currentActiveStep === 0) {
        this.steps[nextActiveStep].data.resourceList = JSON.parse(
          JSON.stringify(
            prevData.resourceList.filter(
              (item) => item.channelSuccess && item._hasBackupTask
            )
          )
        );
      } else {
        this.steps[nextActiveStep].data.resourceList = JSON.parse(
          JSON.stringify(prevData.resourceList)
        );
      }
    },
  },
};
