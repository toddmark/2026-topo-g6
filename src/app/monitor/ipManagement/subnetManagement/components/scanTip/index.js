import { mutations } from "../../utils/store";
import { manualScan } from "./utils/request";

export default {
  name: "ScanTip",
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
    return { manualScanLoading: false };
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
        mutations.showManualScanDialog();

        const { result, message } = await manualScan({
          subnet: this.subnet,
        });

        this.manualScanLoading = false;
        mutations.hideManualScanDialog();

        if (result) {
          this.$success("手动扫描成功！");
        } else {
          this.$error(message);
        }
      } catch (err) {
        console.error(err);
      }
    },
  },
};
