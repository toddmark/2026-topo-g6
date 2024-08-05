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
    async next() {
      const currentActiveStep = this.activeStep;
      const currData = this.steps[currentActiveStep].data;
      const nextActiveStep = this.activeStep + 1;
      const nextData = this.steps[nextActiveStep].data;

      if (currentActiveStep === 0) {
        const backupCondition = (item) => item._hasBackupTask;
        const ifSomeHasBackupTask = currData.resourceList.some(backupCondition);

        if (!ifSomeHasBackupTask) {
          return this.$message.warning(
            "必须存在有备份任务的资源才可以执行配置恢复"
          );
        }

        const channelSuccessEmptyCondition = (item) =>
          item.channelSuccess == null;
        // 还未测试
        const ifSomeChannelSuccessEmpty = currData.resourceList.some(
          channelSuccessEmptyCondition
        );

        if (ifSomeChannelSuccessEmpty) {
          return this.$message.warning(
            "存在还未进行测试的资源，请先测试通道状态，再进入下一步"
          );
        }

        const channelSuccessCondition = (item) => item.channelSuccess;
        const ifSomeChannelSuccess = currData.resourceList.some(
          channelSuccessCondition
        );

        if (!ifSomeChannelSuccess) {
          return this.$message.warning(
            "请先测试通道状态并且通道状态正常，再进入下一步"
          );
        }

        nextData.resourceList = JSON.parse(
          JSON.stringify(
            currData.resourceList.filter(
              (item) => channelSuccessCondition(item) && backupCondition(item)
            )
          )
        );
      } else if (currentActiveStep === 1) {
        const someItemConfigEmpty = currData.resourceList.some(
          (item) => !item.config
        );

        if (someItemConfigEmpty) {
          return this.$message.warning(
            "存在未配置文件的资源，请配置后进行下一步"
          );
        }

        const { action } = await this.$commonHiteConfirm({
          text: "即将对所选设备执行配置恢复，若载入的配置文件不正确，可能会影响设备或者当前业务的正常运行，请确认是否继续执行配置恢复任务？",
        });

        if (action === "cancel") return;

        nextData.resourceList = JSON.parse(
          JSON.stringify(currData.resourceList)
        );
      } else if (currentActiveStep === 2) {
        const condition = (item) =>
          item._backupStatus === "success" && item._sendStatus === "success";
        const ifSomeBackupAndSendSuccess =
          currData.resourceList.some(condition);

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

      this.activeStep++;
    },
  },
};
