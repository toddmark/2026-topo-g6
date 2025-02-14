import MonitorParamsDialog from "@/app/components/ip/monitor/paramsDialog/index.vue";
import MonitorStatusTable from "@/app/components/ip/monitor/statusTable/index.vue";
import { getMonitorParamsDialogCfg } from "@/app/components/ip/monitor/paramsDialog/utils/config";
import { validateIp } from "@/components/hite/ip/rule";
import DebounceUtil from "@/utils/lodash/debounceUtil";

export default {
  name: "IpStatusQuery",
  components: { MonitorParamsDialog, MonitorStatusTable },
  data() {
    return {
      form: {
        ip: "",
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
      },
      min: [0, 0, 0, 1],
      max: [255, 255, 255, 254],
      statusIp: "",
      debounceUtil: new DebounceUtil(),
      setting: getMonitorParamsDialogCfg(),
      loading: false,
    };
  },
  created() {
    this.debounceUtil.add(this.search, 250);
    this.debounceUtil.add(this.ipAddressChange, 800);
  },
  mounted() {
    this.$refs.ipAddress.focusFirstIpt();
  },
  activated() {
    this.$refs.ipAddress.focusCrtIpt();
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
    validate() {
      return new Promise((resolve) =>
        this.$refs.searchForm.validate((valid) => resolve(valid))
      );
    },
    search() {
      this.$refs.statusTable.reloadData();
    },
    ipAddressChange(val) {
      this.statusIp = val;
    },
    async submit() {
      const valid = await this.validate();

      if (!valid) {
        this.$warn("请输入完整IP地址");
        return false;
      }

      this.debounceUtil.call(this.search);
    },
    loadingChange(value) {
      this.loading = value;
    },
  },
};
