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
      const currData = this.steps[currentActiveStep].data;
      const nextActiveStep = this.activeStep + 1;
      const nextData = this.steps[nextActiveStep].data;

      if (currentActiveStep === 0) {
        const condition = (item) => item.channelSuccess;
        const ifSomeChannelSuccess = currData.resourceList.some(condition);

        if (!ifSomeChannelSuccess) {
          return this.$message.warning(
            "请先测试通道状态并且通道状态正常，再进入下一步"
          );
        }

        nextData.resourceList = JSON.parse(
          JSON.stringify(currData.resourceList.filter(condition))
        );
      } else if (currentActiveStep === 3) {
        const condition = (item) =>
          item._backupStatus === "success" && item._sendStatus === "success";
        const ifSomeBackupAndSendSuccess = currData.resourceList.some(condition);

        if (!ifSomeBackupAndSendSuccess) {
          return this.$message.warning(
            "不存在备份状态是成功且下发状态是完成的资源，无法进入下一步"
          );
        }
        nextData.resourceList = JSON.parse(
          JSON.stringify(currData.resourceList.filter(condition))
        );
      } else {
        nextData.resourceList = JSON.parse(
          JSON.stringify(currData.resourceList)
        );
      }

      if (currentActiveStep > 0) {
        nextData.script = currData.script;
      }

      this.activeStep++;
    },
  },
};
