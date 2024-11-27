import { getObject, getArray, tryParse } from "@/utils/index";
import PortTable from "../portTable/index.vue";
import ScanProgressDialog from "../scanProgressDialog/index.vue";
import { manualScan } from "./utils/request";
import {
  getDefaultTableData,
  getRules,
  getScanProgressDialogCfg,
  getProgressCfg,
  SUCCEED,
} from "./utils/config";

export default {
  name: "ScanPortDialog",
  components: { PortTable, ScanProgressDialog },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    subnet: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      form: {
        ports: getDefaultTableData(),
      },
      rules: getRules(),
      scanProgressDialogCfg: getScanProgressDialogCfg(),
      cfmBtnLoading: false,
      progressCfg: getProgressCfg(),
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    showProgress({ topics }) {
      this.progressCfg = getProgressCfg();
      this.progressCfg.loading = true;
      this.progressCfg.topics = topics;
    },
    hideProgress() {
      this.progressCfg.loading = false;
      this.progressCfg.topics = "";
    },
    handleBeeping(message) {
      message = getObject(message);
      const messageList = getArray(message[this.progressCfg.topics]);
      const data = tryParse(messageList[0], null);

      if (!data) {
        this.hideProgress();
        this.$errorTip(`扫描失败，请重试`);
        return;
      }

      this.progressCfg.progress.percentage = data.progress;

      const status = data.status;

      if (this.percentage > 0 || status === SUCCEED) {
        this.updateProgress();
      }

      if (status === SUCCEED) {
        this.progressCfg.text = "扫描完成";
        this.progressCfg.textDot = "false";

        setTimeout(async () => {
          this.hideProgress();
          const { action } = await this.$errorTip(`扫描完成`);

          if (action === "confirm") {
            this.close();
          }
        }, 1000);
      }
    },
    showScanProgressDialog({ topics }) {
      this.scanProgressDialogCfg.visible = true;
      this.scanProgressDialogCfg.topics = topics;
    },
    closeScanProgressDialog() {
      this.scanProgressDialogCfg = getScanProgressDialogCfg();
      this.close();
    },
    updateProgress() {
      this.$emit("updateProgress");
    },
    validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    async confirm() {
      const valid = await this.validate();
      if (!valid) return;

      const map = this.form.ports.reduce((map, row) => {
        map.set(row.port, true);
        return map;
      }, new Map());
      const ports = Array.from(map.keys());

      try {
        this.cfmBtnLoading = true;

        const { result, message, data } = await manualScan({
          subnet: this.subnet,
          ports,
        });

        this.cfmBtnLoading = false;

        if (result) {
          this.showProgress({ topics: data });
        } else {
          this.$error(message);
        }
      } catch (err) {
        console.error(err);
      }
    },
  },
};
