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
      this.$emit("next");
    },
    openUploadDialog(row) {
      this.uploadDialogConfig.visible = true;
      this.uploadDialogConfig.form = row;
    },
    confirmUploadDialog(config) {
      this.uploadDialogConfig.form.fileName = config.fileName;
      this.uploadDialogConfig.form.config = config.config;
      this.uploadDialogConfig.form.uploadCode = config.uploadCode;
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
      this.backupDialogConfig.data.fileName = "";
      this.backupDialogConfig.data.taskKey = data.label;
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
      const resourceList = [...this.data.resourceList];
      this.data.resourceList = [];
      this.$nextTick(() => {
        // 触发dom更新，渲染测试结果
        this.data.resourceList = [...resourceList];
      });
    },
  },
};
