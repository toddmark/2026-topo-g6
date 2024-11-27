import ScanPortDialog from "../scanPortDialog/index.vue";
import { getScanPortDialogCfg } from "./utils/config";

export default {
  name: "ScanTip",
  components: { ScanPortDialog },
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
      scanPortDialogCfg: getScanPortDialogCfg(),
    };
  },
  computed: {
    subnet() {
      return this.node.subnet;
    },
  },
  methods: {
    showScanPortDialog() {
      this.scanPortDialogCfg.visible = true;
    },
    closeScanPortDialog() {
      this.scanPortDialogCfg = getScanPortDialogCfg();
    },
    updateProgress() {
      this.$emit("updateProgress");
    },
  },
};
