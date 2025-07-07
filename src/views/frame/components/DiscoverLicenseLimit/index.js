import { getDiscoverLicenseLimitDialogCfg } from "./utils/config";
import {ignoreSucceedLimit, succeedLimit} from "./utils/request";

export default {
  name: "DiscoverLicenseLimit",
  data() {
    return {
      discoverLicenseLimitDialogCfg: getDiscoverLicenseLimitDialogCfg(),
      data: {
        title:
          "许可不足",
        advices: [
          "许可用尽，本次发现资源无法监控。",
          "请联系商务人员获取更多许可。"
        ],
        suggestion: "",
      },
    };
  },
  created() {
    this.querySucceedLimit();
  },
  methods: {
    async querySucceedLimit() {
      const { success, data, message } = await succeedLimit();

      if (success) {
        // 如果当前是已有未入库资源
        if (data) {
          this.openDiscoverLicenseLimitDialog();
        }
      } else {
        this.$errorTip(message);
      }
    },
    async ignoreSucceedLimit() {
      const { success, data, message } = await ignoreSucceedLimit();

      if (success) {
        // 如果当前是已有未入库资源
        if (data) {
          this.closeDiscoverLicenseLimitDialog();
        }
      } else {
        this.$errorTip(message);
      }
    },
    openDiscoverLicenseLimitDialog() {
      this.discoverLicenseLimitDialogCfg.visible = true;
    },
    closeDiscoverLicenseLimitDialog() {
      this.discoverLicenseLimitDialogCfg = getDiscoverLicenseLimitDialogCfg();
    },
  },
};
