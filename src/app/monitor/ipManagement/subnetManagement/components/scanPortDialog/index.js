import PortTable from "../portTable/index.vue";
import { manualScan } from "./utils/request";
import {
  getDefaultTableData,
  getPort2Desc,
  getRules,
  getProgressCfg,
} from "./utils/config";

export default {
  name: "ScanPortDialog",
  components: { PortTable },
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
      port2Desc: getPort2Desc(),
      rules: getRules(),
      cfmBtnLoading: false,
      progressCfg: getProgressCfg(),
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    start() {
      this.$emit("start");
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
          this.start();
          this.close();
        } else {
          this.$error(message);
        }
      } catch (err) {
        console.error(err);
      }
    },
  },
};
