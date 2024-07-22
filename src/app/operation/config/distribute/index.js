import ConfigFileDialog from "./components/configFileDialog/index.vue";
import DistributeScriptDialog from "./components/distributeScriptDialog/index.vue";
import RestoreDialog from "./components/restoreDialog/index.vue";
import {
  getIndexTableConfig,
  getConfigFileDialog,
  getDistributeScriptDialog,
  getRestoreDialog,
} from "./utils/config";
import { queryListributeList } from "./utils/request";

export default {
  name: "ConfigSend",
  components: { ConfigFileDialog, DistributeScriptDialog, RestoreDialog },
  data() {
    return {
      tableConfig: getIndexTableConfig({ vm: this }),
      page: [],
      configFileDialog: getConfigFileDialog({ vm: this }),
      distributeScriptDialog: getDistributeScriptDialog({ vm: this }),
      restoreDialog: getRestoreDialog({ vm: this }),
    };
  },
  methods: {
    async queryList(config) {
      const model = JSON.parse(JSON.stringify(config));
      const { distributeList, total } = await queryListributeList({
        config: model,
        vm: this,
      });

      this.page = distributeList;
      this.tableConfig.total = total;
    },
    openConfigFileDialog({ fileContent, title, row }) {
      this.configFileDialog.visible = true;
      this.configFileDialog.title = `${row.ip || ""}${title}`;
      this.configFileDialog.fileContent = fileContent;
    },
    closeConfigFileDialog() {
      this.configFileDialog = getConfigFileDialog({ vm: this });
    },
    openDistributeScriptDialog() {
      this.distributeScriptDialog.visible = true;
    },
    closeDistributeScriptDialog() {
      this.distributeScriptDialog = getDistributeScriptDialog({ vm: this });
    },
    openRestoreDialog() {
      this.restoreDialog.visible = true;
    },
    closeRestoreDialog() {
      this.restoreDialog = getRestoreDialog({ vm: this });
    },
    async toComparePage(row) {
      this.$toPage({
        name: "configDistributeDetail",
        params: { id: row.id },
      });
    },
    refreshData() {
      this.$refs.table.reloadData();
    },
  },
};
