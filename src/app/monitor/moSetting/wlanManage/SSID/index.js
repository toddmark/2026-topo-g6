import ResourcePerformanceView from "../../../topology/childComps/ResourcePerformanceView.vue";
import { querySsidList } from "./utils/request";
import { getTableConfig } from "./utils/config";

export default {
  name: "SSID",
  components: {
    ResourcePerformanceView,
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
    };
  },
  methods: {
    async loadPage(config) {
      const { success, data, total, message } = await querySsidList(config);

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    openAcPerformanceDialog(row) {
      const { acMetaClass, acResourceId } = row;
      this.$refs.resourcePerformanceView.openDialog(
        acMetaClass,
        acResourceId,
        "performance"
      );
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
  },
};
