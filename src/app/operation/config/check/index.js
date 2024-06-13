import configBackupResourceService from "@/api/operation/configBackupResourceService";
import utils from "@/utils/utils";
import { getManagementTableConfig } from "./utils/config";
const { uuid } = utils;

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
    queryList(config) {
      configBackupResourceService.queryResourceList(config).then((res) => {
        if (res.status === 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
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
    changeStatusColor() {},
    refreshData() {
      this.$refs.table.reloadData();
    },
  },
};
