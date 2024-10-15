import ScanDialog from "../../components/scanDialog/index.vue";
import { manualScan } from "./utils/request";
import { getScanDialogConfig } from "./utils/config";

export default {
  name: "ScanTip",
  components: { ScanDialog },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
    ifOpenAutoScan: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      manualScanLoading: false,
      scanDialogConfig: getScanDialogConfig(),
    };
  },
  computed: {
    subnet() {
      return this.node.subnet;
    },
  },
  methods: {
    async manualScan() {
      try {
        await this.$hiteConfirm("是否进行手动扫描?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });

        this.manualScanLoading = true;

        const { result, message, data } = await manualScan({
          subnet: this.subnet,
        });

        this.manualScanLoading = false;

        if (result) {
          this.showScanDialog({ topics: data });
        } else {
          this.$error(message);
        }
      } catch (err) {
        console.error(err);
      }
    },
    showScanDialog({ topics }) {
      this.scanDialogConfig.visible = true;
      this.scanDialogConfig.topics = topics;
    },
    closeScanDialog() {
      this.scanDialogConfig = getScanDialogConfig();
    },
    updateProgress() {
      this.$emit("updateProgress");
    },
  },
};
