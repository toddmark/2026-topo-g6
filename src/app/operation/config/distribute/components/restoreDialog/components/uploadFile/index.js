import { getUploadFileTableConfig } from "../../utils/config";
import UploadDialog from "../../../uploadDialog/index.vue";
import BackupDialog from "../../../backupDialog/index.vue";
import {
  getUploadDialogConfig,
  getConfigFileDialog,
  getBackupDialogConfig,
} from "../../utils/config";
import ConfigFileDialog from "../../../configFileDialog/index.vue";

export default {
  name: "UploadFile",
  components: { UploadDialog, ConfigFileDialog, BackupDialog },
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
      }),
    },
  },
  data() {
    return {
      tableConfig: getUploadFileTableConfig({ vm: this }),
      uploadDialogConfig: getUploadDialogConfig({ vm: this }),
      configFileDialog: getConfigFileDialog({ vm: this }),
      backupDialogConfig: getBackupDialogConfig({ vm: this }),
    };
  },
  methods: {
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getMonitorStateColor(status) {
      if (status == "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getWorkingStateColor(status) {
      if (status == "online") {
        return "online-color";
      } else if (status == "offline") {
        return "offline-color";
      } else {
        return "unknown-color";
      }
    },
    prev() {
      this.$emit("prev");
    },
    async next() {
      const someItemConfigEmpty = this.data.resourceList.some(
        (item) => !item.config
      );

      if (someItemConfigEmpty) {
        return this.$message.warning(
          "存在为配置文件的资源，请配置后进行下一步"
        );
      }

      const { action } = await this.$commonHiteConfirm({
        text: "即将对所选设备执行配置恢复，若载入的配置文件不正确，可能会影响设备或者当前业务的正常运行，请确认是否继续执行配置恢复任务？",
      });
      if (action === "cancel") return;

      this.$emit("next");
    },
    openUploadDialog(row) {
      this.uploadDialogConfig.visible = true;
      this.uploadDialogConfig.form = row;
    },
    confirmUploadDialog(config) {
      this.uploadDialogConfig.form.fileName = config.fileName;
      this.uploadDialogConfig.form.config = config.config;
      this.refresh();
      this.closeUploadDialog();
    },
    closeUploadDialog() {
      this.uploadDialogConfig = getUploadDialogConfig({ vm: this });
    },
    openConfigFileDialog(row) {
      this.configFileDialog.visible = true;
      this.configFileDialog.title = `${row.ip || ""}配置`;
      this.configFileDialog.fileContent = row.config;
    },
    closeConfigFileDialog() {
      this.configFileDialog = getConfigFileDialog({ vm: this });
    },
    openBackupDialog(row) {
      this.backupDialogConfig.visible = true;
      this.backupDialogConfig.data = row;
    },
    confirmBackupDialog(data) {
      this.backupDialogConfig.data.config = data.content;
      this.refresh();
      this.closeBackupDialog();
    },
    closeBackupDialog() {
      this.backupDialogConfig = getBackupDialogConfig({ vm: this });
    },
    singleDel(row) {
      this.data.resourceList = this.data.resourceList.filter(
        (item) => item.id !== row.id
      );
    },
    refresh() {
      this.data.resourceList = [...this.data.resourceList];
    },
  },
};
