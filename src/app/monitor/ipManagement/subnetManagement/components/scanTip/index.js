import ScanPortDialog from "../scanPortDialog/index.vue";
import { getScanPortDialogCfg } from "./utils/config";
import moment from "moment";
export default {
  name: "ScanTip",
  components: { ScanPortDialog },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    }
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
    start(){
      this.$emit("start");
    }
  },
};
