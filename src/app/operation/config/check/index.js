import configBackupResourceService from "@/api/operation/configBackupResourceService";
import { getManagementTableConfig } from "./utils/config";
import { requestResourceList } from "./utils/request";

export default {
  name: "ConfigCheck",
  data() {
    return {
      tableConfig: getManagementTableConfig({ vm: this }),
      page: [],
      multipleSelection: [],
    };
  },
  methods: {
    async queryList(config) {
      const model = JSON.parse(JSON.stringify(config));

      const filters = [this.__newFilter({column: "delFlag", comparison: "EQ", params: false})];
      model.filters = this.__andFilters(model.filters, filters);

      const { resourceList, total } = await requestResourceList({
        config: model,
        vm: this,
      });

      this.page = resourceList;
      this.tableConfig.total = total;
    },
    // 配置变更监测
    configChangeMonitoring() {
      this.$toPage({
        name: "changeCheckMonitor",
      });
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      configBackupResourceService.deleteResource(ids).then((res) => {
        if (res.status === 200) {
          this.$deleteInfo(res.data);
          this.$refs.table.reloadData();
        } else {
          this.$errorTip("删除失败:" + res.message);
        }
      });
    },
    singleDel(row) {
      this.del([row.id]);
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.id));
    },
    getEnableStatusColor(status) {
      if (status) {
        return "red-column";
      } else {
        return "green-column";
      }
    },
    refreshData() {
      this.$refs.table.reloadData();
    },
  },
};
