import newDeviceDervice from "@/api/monitor/newDeviceDervice";
import AddToLibDialog from "../AddToLibDialog/index.vue";
import { getTableConfig, getAddToLibDialogCfg } from "./utils/config";
import { queryPage } from "./utils/request";

export default {
  name: "NewDeviceDialog",
  components: { AddToLibDialog },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      addToLibDialogCfg: getAddToLibDialogCfg(),
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.newDeviceTable.reloadData();
    });
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async loadPage(config) {
      const { success, message, page, total } = await queryPage({ config });

      if (!success) {
        return this.$errorTip(message);
      }

      this.page = page;
      this.tableConfig.total = total;
    },
    confirmNewDevice({ id }) {
      this.$hiteConfirm("是否需要将设备入库?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          newDeviceDervice.importNewDeviceToDB({ id }).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
            } else {
              this.$errorTip(res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    openAddToLibDialog({ id }) {
      this.addToLibDialogCfg.visible = true;
      this.addToLibDialogCfg.id = id;
    },
    closeAddToLibDialog() {
      this.addToLibDialogCfg = getAddToLibDialogCfg();
    },
    addToLib(row) {
      const ifDiscoveredLink = this.__isMeta(row.metaClass, "Link");

      if (ifDiscoveredLink) {
        this.confirmNewDevice(row);
      } else {
        this.openAddToLibDialog(row);
      }
    },
    delNewDevice({ id, status }) {
      const title = status == 0 ? "忽略" : "删除";
      this.$hiteConfirm("确认" + title + "吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          newDeviceDervice.deleteNewDevice(id).then((res) => {
            if (res.status === 200) {
              this.$batchInfo({ data: res.data, type: title });
              this.$refs.newDeviceTable.reloadData();
            } else {
              this.$errorTip(title + "失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
  },
};
