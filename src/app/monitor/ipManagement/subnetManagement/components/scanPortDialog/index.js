import PortTable from "../portTable/index.vue";
import ScanProgressDialog from "../scanProgressDialog/index.vue";
import { manualScan } from "./utils/request";
import {
  getDefaultTableData,
  getRules,
  getScanProgressDialogCfg,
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
    };
  },
  methods: {
    close() {
      this.$emit("close");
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
          this.showScanProgressDialog({ topics: data });
        } else {
          this.$error(message);
        }
      } catch (err) {
        console.error(err);
      }
    },
  },
};
