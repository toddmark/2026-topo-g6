import { getArray } from "@/utils/index";
import { getSettings, getRules } from "./utils/config";
import { querySettings, saveSettings } from "./utils/request";

export default {
  name: "MonitorParamsDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      settings: getSettings(),
      rules: getRules(),
      tcpPortOptions: [],
      loading: false,
      cfmBtnLoading: false,
    };
  },
  created() {
    this.querySettings();
  },
  methods: {
    async querySettings() {
      this.loading = true;
      // 请求桌面信息，获取是否打开声音弹窗的开关
      const { success, message, data, tcpPortOptions } = await querySettings();
      this.loading = false;

      if (!success) {
        this.$errorTip(`查询失败：${message}`);
        this.close();
        return false;
      }

      this.settings = data;
      this.$addToWatchMap({ props: ["settings"] });
      this.tcpPortOptions = tcpPortOptions;
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.cfmBtnLoading = true;
          const { success, message } = await saveSettings(this.settings);
          this.cfmBtnLoading = false;

          if (success) {
            this.$success("保存成功");
            this.close();
          } else {
            return this.$errorTip(message);
          }
        } else {
          return false;
        }
      });
    },
    close() {
      this.$deleteUnwatchMap({ props: ["settings"] });
      this.$emit("close");
    },
    async handleClose() {
      if (this.unsaveObj[`settings`]) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.close();
    },
    changePortsOptions(tcpPorts) {
      tcpPorts = getArray(tcpPorts);
      tcpPorts.forEach((p) => {
        const reg = /^[0-9]+$/;
        if (reg.test(p)) {
          const index = this.tcpPortOptions.findIndex((po) => po.value == p);
          if (index < 0) {
            this.tcpPortOptions.push({
              label: p,
              value: p,
            });
          }
        }
      });
    },
  },
};
