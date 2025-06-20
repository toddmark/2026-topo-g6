import ResourcePerformanceView from "../../../../topology/childComps/ResourcePerformanceView.vue";
import { queryApList } from "../../AP/utils/request";
import { getTableConfig } from "./utils/config";

export default {
  name: "ApListDialog",
  components: {
    ResourcePerformanceView,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "AP列表",
    },
    resourceId: {
      type: Number,
    },
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      page: [],
      loading: true,
    };
  },
  methods: {
    async loadPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.resourceId = this.resourceId;

      const { success, data, message, total } = await queryApList(config);
      this.loading = false;

      if (success) {
        this.page = data;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    openResourceDialog({ row }) {
      const { acMateClass, acResourceId } = row;
      this.$refs.resourcePerformanceView.openDialog(
        acMateClass,
        acResourceId,
        "resource"
      );
    },
    close() {
      this.$emit("close");
    },
  },
};
