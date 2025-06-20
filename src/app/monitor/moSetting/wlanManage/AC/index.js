import ResourcePerformanceView from "../../../topology/childComps/ResourcePerformanceView.vue";
import ApListDialog from "../components/apListDialog/index.vue";
import { queryAcList } from "./utils/request";
import { getTableConfig, getApListDlgConfig } from "./utils/config";

export default {
  name: "AC",
  components: {
    ResourcePerformanceView,
    ApListDialog,
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      apListDlgConfig: getApListDlgConfig(),
    };
  },

  methods: {
    async loadPage(config) {
      const { success, data, total, message } = await queryAcList(config);

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    openPerformanceDialog(row) {
      const { metaClass, id } = row;
      this.$refs.resourcePerformanceView.openDialog(
        metaClass,
        id,
        "performance"
      );
    },
    openResourceDialog(row) {
      const { metaClass, id } = row;
      this.$refs.resourcePerformanceView.openDialog(metaClass, id, "resource");
    },
    openApListDialog(row) {
      this.apListDlgConfig.visible = true;
      this.apListDlgConfig.title = `AP列表(${row.label}-${row.ip})`;
      this.apListDlgConfig.resourceId = row.id;
    },
    closeApListDialog() {
      this.apListDlgConfig = getApListDlgConfig();
    },
  },
};
