import { getNumber } from "@/utils/index";
import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getTableConfig } from "./utils/config.js";
import { queryList } from "./utils/request.js";
import AddSubnetDialog from "../addSubnetDialog/index.vue";

export default {
  name: "SubnetTable",
  components: { AddSubnetDialog },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      addDialogVisible: false,
      btnLoading: false,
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
      const { list, total } = await queryList(config);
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
      if (this.btnLoading) return;

      this.btnLoading = true;

      const { subnet } = row;

      ipManagementService
        .updateScanStatus({ subnet, scanning: true })
        .then((res) => {
          if (res.status == 200) {
            this.$success("开启成功");
          } else {
            this.$error("开启失败", res);
          }
        })
        .catch((err) => {
          this.$error("开启失败", err);
        })
        .finally(() => {
          this.btnLoading = false;
        });
    },
    stop(row) {
      if (this.btnLoading) return;

      this.btnLoading = true;

      const { subnet } = row;

      ipManagementService
        .updateScanStatus({ subnet, scanning: false })
        .then((res) => {
          if (res.status == 200) {
            this.$success("关闭成功");
          } else {
            this.$error("关闭失败", res);
          }
        })
        .catch((err) => {
          this.$error("关闭失败", err);
        })
        .finally(() => {
          this.btnLoading = false;
        });
    },
    reload() {
      console.log("reloadData");
      this.$refs.table.reloadData();
    },
  },
};
