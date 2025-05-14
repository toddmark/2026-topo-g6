import MonitorParamsDialog from "@/app/components/ip/monitor/paramsDialog/index.vue";
import MonitorStatusTable from "@/app/components/ip/monitor/statusTable/index.vue";
import { getMonitorParamsDialogCfg } from "@/app/components/ip/monitor/paramsDialog/utils/config";
import { validateIp, validateMac } from "@/utils/validate";
import DebounceUtil from "@/utils/lodash/debounceUtil";

export default {
  name: "IpStatusQuery",
  components: { MonitorParamsDialog, MonitorStatusTable },
  data() {
    return {
      form: {
        ip: "",
        mac: "",
      },
      rules: {
        ip: [
          {
            required: true,
            message: "请输入完整IP地址",
            trigger: "change",
            validator: validateIp,
          },
        ],
        mac: [
          {
            required: true,
            message: "请输入完整MAC地址",
            trigger: "change",
            validator: validateMac,
          },
        ],
      },
      type: "ip",
      queryBy: "ip",
      minIp: [0, 0, 0, 1],
      maxIp: [255, 255, 255, 254],
      minMac: [0, 0, 0, 0, 0, 1],
      maxMac: [255, 255, 255, 255, 255, 254],
      debounceUtil: new DebounceUtil(),
      setting: getMonitorParamsDialogCfg(),
      isShowStatusTable: false,
      loading: false,
    };
  },
  computed: {
    refAddress() {
      let refAddress = null;

      if (this.type === "ip") {
        refAddress = this.$refs.ipAddress;
      } else {
        refAddress = this.$refs.macAddress;
      }

      return refAddress;
    },
    orders() {
      if (this.queryBy === "ip") {
        return ["ip-table", "mac-table"];
      } else if (this.queryBy === "mac") {
        return ["mac-table", "ip-table"];
      }
    },
  },
  created() {
    this.debounceUtil.add(this.search, 250);
  },
  mounted() {
    this.focusFirstIpt();
  },
  activated() {
    this.focusCrtIpt();
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    openSetting() {
      this.setting.visible = true;
    },
    closeSetting() {
      this.setting = getMonitorParamsDialogCfg();
    },
    focusFirstIpt() {
      this.refAddress.focusFirstIpt();
    },
    focusCrtIpt() {
      this.refAddress.focusCrtIpt();
    },
    handleTypeChange() {
      setTimeout(() => {
        this.focusCrtIpt();
      }, 0);
    },
    refreshTable() {
      this.isShowStatusTable = false;
      this.$nextTick(() => {
        this.isShowStatusTable = true;
      });
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.searchForm.validateField(this.type, (errorMessage) =>
          resolve(errorMessage)
        )
      );
    },
    search() {
      this.queryBy = this.type;
      this.refreshTable();
    },
    async submit() {
      const errorMessage = await this.validate();

      if (errorMessage) {
        this.$warn(errorMessage);
        return false;
      }

      this.debounceUtil.call(this.search);
    },
    loadingChange(value) {
      this.loading = value;
    },
  },
};
