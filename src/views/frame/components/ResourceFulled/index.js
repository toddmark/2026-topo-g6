import { getResoFulledDialogCfg } from "./utils/config";
import { queryResourceLicenseLimit } from "./utils/request";

export default {
  name: "ResourceFulled",
  data() {
    return {
      resoFulledDialogCfg: getResoFulledDialogCfg(),
      data: {
        title:
          "您的软件许可节点已用完，超出许可节点数量的资源将无法添加到系统中",
        advices: [
          "1.请前往资源中心-资源管理中删除多余的节点以留出足够空余节点数量",
          "2.前往资源中心-发现结果中再将需要的资源手工入库",
        ],
        suggestion: "推荐您购买更多的许可节点数以更好的管理",
      },
    };
  },
  created() {
    // this.queryResourceLicenseLimit();
  },
  methods: {
    async queryResourceLicenseLimit() {
      const { success, data, message } = await queryResourceLicenseLimit();

      if (success) {
        // 如果当前是已有未入库资源
        if (data) {
          this.openResoFulledDialog();
        }
      } else {
        this.$errorTip(message);
      }
    },
    openResoFulledDialog() {
      this.resoFulledDialogCfg.visible = true;
    },
    closeResoFulledDialog() {
      this.resoFulledDialogCfg = getResoFulledDialogCfg();
    },
  },
};
