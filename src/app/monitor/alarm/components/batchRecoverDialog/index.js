import { getArray } from "@/utils/index";
import TrapRuleDetailDialog from "@/app/components/alarm/trap/ruleDetailDialog/index.vue";
import SyslogRuleDetailDialog from "@/app/components/alarm/syslog/ruleDetailDialog/index.vue";
import {
  getRules,
  getDelayTimeOptions,
  getTrapRuleDialogCfg,
  getSyslogRuleDialogCfg,
} from "./utils/config";
import { getReqData } from "./utils/index";
import { confirmAlarm, getRuleDetail } from "./utils/request";

export default {
  name: "BatchRecoverDialog",
  components: {
    TrapRuleDetailDialog,
    SyslogRuleDetailDialog,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    form: {
      type: Object,
      default: () => ({}),
    },
    currTreeType: {
      type: String,
      default: "trap",
    },
    title: {
      type: String,
      default: "人工恢复",
    },
  },
  data() {
    return {
      rules: getRules(),
      delayTimeOptions: getDelayTimeOptions(),
      confirmBtnLoading: false,
      trapRuleDialogCfg: getTrapRuleDialogCfg(),
      syslogRuleDialogCfg: getSyslogRuleDialogCfg(),
      ruleDetail: null,
      loading: false,
    };
  },
  computed: {
    isTrapOrSyslog() {
      const { currTreeType } = this;
      const types = ["trap", "syslog"];
      return types.includes(currTreeType);
    },
    // isSingle: 是否是处理单条数据
    isSingle() {
      const alarmIds = getArray(this.form.alarmIds);
      return alarmIds.length === 1;
    },
  },
  created() {
    // 如果是 trap 或 syslog，且是单条数据，显示告警规则
    if (this.isTrapOrSyslog && this.isSingle) {
      this.getRuleDetail();
    }
  },
  methods: {
    async getRuleDetail() {
      const { currTreeType } = this;
      this.loading = true;
      const { success, data, message } = await getRuleDetail({
        id: this.form.detectorId,
        currTreeType,
      });
      this.loading = false;

      if (!success) {
        return this.$errorTip(message);
      }

      this.ruleDetail = data;
      this.form.timing = data.timing;
      this.form.timeout = data.timeout;
    },
    popAlarmRuleDetail() {
      const { currTreeType } = this;

      if (currTreeType === "trap") {
        this.openTrapRuleDetailDialog();
      } else if (currTreeType === "syslog") {
        this.openSyslogRuleDetailDialog();
      }
    },
    openTrapRuleDetailDialog() {
      this.trapRuleDialogCfg.visible = true;
      this.trapRuleDialogCfg.title = `${this.trapRuleDialogCfg.title} - ${this.form.detectorLabel}`;
      this.trapRuleDialogCfg.form = this.form;
    },
    closeTrapRuleDetailDialog() {
      this.trapRuleDialogCfg = getTrapRuleDialogCfg();
    },
    openSyslogRuleDetailDialog() {
      this.syslogRuleDialogCfg.visible = true;
      this.syslogRuleDialogCfg.title = `${this.syslogRuleDialogCfg.title} - ${this.form.detectorLabel}`;
      this.syslogRuleDialogCfg.form = this.form;
    },
    closeSyslogRuleDetailDialog() {
      this.syslogRuleDialogCfg = getSyslogRuleDialogCfg();
    },
    close() {
      this.$emit("close");
    },
    async validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    async confirm() {
      const valid = await this.validate();
      if (!valid) return;
      const { currTreeType, isTrapOrSyslog, isSingle } = this;
      const reqData = getReqData({
        form: this.form,
        currTreeType,
        delayTimeOptions: this.delayTimeOptions,
      });

      this.confirmBtnLoading = true;
      const { success, message } = await confirmAlarm({
        reqData,
        currTreeType,
        isTrapOrSyslog,
        isSingle,
      });
      this.confirmBtnLoading = false;

      if (success) {
        this.$message({
          message: "确认成功",
          type: "success",
        });
        this.$store.dispatch("app/setAlarmConfirmed", true);
        this.close();
      } else {
        this.$errorTip(message);
      }
    },
  },
};
