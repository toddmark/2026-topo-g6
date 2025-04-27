import ScanPortDialog from "../scanPortDialog/index.vue";
import ScanTip from "../scanTip/index.vue";
import { getScanPortDialogCfg } from "./utils/config";
import moment from "moment";
export default {
  name: "ScanBtn",
  components: { ScanPortDialog, ScanTip },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
    showTip: {
      type: Boolean,
      default: true,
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
    timestampToDate(str) {
      return moment(str).format("YYYY-MM-DD HH:mm:ss");
    },
    showScanPortDialog() {
      this.scanPortDialogCfg.visible = true;
    },
    closeScanPortDialog() {
      this.scanPortDialogCfg = getScanPortDialogCfg();
    },
    start() {
      this.$emit("start");
    },
  },
};
