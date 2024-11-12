import DiscoveryParamsDialog from "@/app/components/discover/paramsDialog/index.vue";
import { getDiscParamsDlCfg } from "@/app/components/discover/paramsDialog/utils/config";
import { getTableConfig } from "./utils/config";
import { queryList } from "./utils/request";

export default {
  name: "StrangerTask",
  components: { DiscoveryParamsDialog },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      discParamsDlCfg: getDiscParamsDlCfg(),
    };
  },
  methods: {
    async loadTable(config) {
      const { list, total } = await queryList(config);

      this.page = list;
      this.tableConfig.total = total;
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    toDiscoveryDetail(row) {
      this.$toPage({
        name: "discoveryRecordDetail",
        params: {
          id: row.discoverResult,
        },
      });
    },
    showDiscoveryParamsDialog(row) {
      this.discParamsDlCfg.visible = true;
      this.discParamsDlCfg.data = row.plan;
    },
    closeDiscoveryParamsDialog() {
      this.discParamsDlCfg = getDiscParamsDlCfg();
    },
  },
};
