import { getNumber } from "@/utils/index";
import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getTableConfig } from "./utils/config.js";
import { queryList, deleteSubnets } from "./utils/request.js";
import AddSubnetDialog from "../addSubnetDialog/index.vue";

export default {
  name: "SubnetTable",
  components: { AddSubnetDialog },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
    subnetResourceMap: {
      type: Map,
      default: () => new Map(),
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      addDialogVisible: false,
    };
  },
  watch: {
    node: {
      handler(val) {
        this.$nextTick(() => {
          this.reload();
        });
      },
      immediate: true,
    },
  },
  methods: {
    async loadPage(config) {
      config = JSON.parse(JSON.stringify(config));
      config.parentId = this.node.id;
      console.log("loadPage", config);
      console.log(this.node);
      const { subnetResourceMap } = this;
      const { list, total } = await queryList(config, { subnetResourceMap });
      this.page = list;
      this.tableConfig.total = total;
    },
    getScanStatusCls(data) {
      return data.row.scanning === true
        ? "green-column"
        : data.row.scanning === false
        ? "red-column"
        : "";
    },
    getPercentage(value) {
      return getNumber(value);
    },
    handleSubnetClick(data) {
      console.log(data);
      this.$emit("clickSubnetTitle", data);
    },
    openAddDialog() {
      this.addDialogVisible = true;
    },
    closeAddDialog() {
      this.addDialogVisible = false;
    },
    start(row) {
      if (row._startLoading) return;

      this.$set(row, "_startLoading", true);

      const { subnet } = row;

      ipManagementService
        .updateScanStatus({ subnet, scanning: true })
        .then((res) => {
          if (res.status == 200) {
            this.$success("开启成功");
            this.reload();
          } else {
            this.$error("开启失败", res);
          }
        })
        .catch((err) => {
          this.$error("开启失败", err);
        })
        .finally(() => {
          row._startLoading = false;
        });
    },
    stop(row) {
      if (row._stopLoading) return;

      this.$set(row, "_stopLoading", true);

      const { subnet } = row;

      ipManagementService
        .updateScanStatus({ subnet, scanning: false })
        .then((res) => {
          if (res.status == 200) {
            this.$success("关闭成功");
            this.reload();
          } else {
            this.$error("关闭失败", res);
          }
        })
        .catch((err) => {
          this.$error("关闭失败", err);
        })
        .finally(() => {
          row._stopLoading = false;
        });
    },
    reload() {
      this.$refs.table.reloadData();
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      const { success, message, res } = await deleteSubnets({ ids });

      if (success) {
        this.$deleteInfo(res.data);
      } else {
        this.$errorTip(`删除失败: ${message}`);
      }
    },
    singleDel(row) {
      this.del([row.resourceId]);
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();

      selection = selection.filter(
        (sel) => !sel.scanning && sel.resourceId != null
      );

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条关闭扫描的子网，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.resourceId));
    },
    emitRefresh() {
      this.$emit("refresh");
    },
  },
};
