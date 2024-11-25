import ScanProgressDialog from "../scanProgressDialog/index.vue";
import { manualScan } from "./utils/request";
import { getScanProgressDialogCfg } from "./utils/config";

export default {
  name: "ScanTip",
  components: { ScanProgressDialog },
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
      scanProgressDialogCfg: getScanProgressDialogCfg(),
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
      this.scanProgressDialogCfg.visible = true;
      this.scanProgressDialogCfg.topics = topics;
    },
    closeScanDialog() {
      this.scanProgressDialogCfg = getScanProgressDialogCfg();
    },
    updateProgress() {
      this.$emit("updateProgress");
    },
  },
};
