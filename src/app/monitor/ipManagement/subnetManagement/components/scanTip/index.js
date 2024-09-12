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
    return {
      manualScanLoading: false,
    };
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

        const { result, message } = await manualScan({
          id: this.node.id,
          scanning: true,
        });

        this.manualScanLoading = false;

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
