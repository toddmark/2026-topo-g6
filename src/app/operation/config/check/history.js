import configBackupResourceService from "@/api/operation/configBackupResourceService";
import utils from "@/utils/utils";
import { getHistoryTableConfig } from "./utils/config";
const { uuid } = utils;

export default {
  name: "ConfigCheck",
  data() {
    return {
      tableConfig: getHistoryTableConfig({ vm: this }),
      page: [],
      multipleSelection: [],
    };
  },
  methods: {
    queryList(config) {
      const model = JSON.parse(JSON.stringify(config));

      model.filters = [
        this.__newFilter({
          column: "delFlag",
          comparison: "EQ",
          params: true,
        }),
      ];

      configBackupResourceService.queryResourceList(model).then((res) => {
        if (res.status === 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    async handleResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = data.row;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({
          name: "performanceDetail",
          params: {
            meta: res?.data?.dataSource?.name,
            id: data.row.resourceId,
          },
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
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
    getMonitorStateColor(monitorState) {
      if (monitorState) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    refreshData() {},
  },
};
