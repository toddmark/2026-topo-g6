import settingService from "@/api/monitor/settingService.js";
import dataCleanService from "@/api/systemSetting/dataClean/dataCleanService.js";

export default {
  name: 'dataClean',
  components: {},
  created() {
    this.init().finally(() => {
      this.$watchPropsChange(['config'])
    })
  },
  data() {
    return {
      config: {
        trapKeepDays: null,
        syslogKeepDays: null,
        alarmKeepDays: null,
        messageKeepDays: null,
        outboundRecordKeepDays: null,
        ipScanRecordKeepDays: null
      },
      saveLoading: false,
      cleanLoading: false,
      rules: {
        trapKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        syslogKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        alarmKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        messageKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        outboundRecordKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        ipScanRecordKeepDays: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
      },
    };
  },
  methods: {
    async init() {
      this.config.trapKeepDays = this.getDays(await settingService.get("trap_validity"), 3);
      this.config.syslogKeepDays = this.getDays(await settingService.get("syslog_validity"), 3);
      this.config.alarmKeepDays = this.getDays(await settingService.get("alarm_validity"), 3);
      this.config.messageKeepDays = this.getDays(await settingService.get("message_validity"), 7);
      this.config.outboundRecordKeepDays = this.getDays(await settingService.get("outbound_record_validity"), 7);
      this.config.mqttForwardingKeepDays = this.getDays(await settingService.get("mqtt_forwarding_validity"), 7);
      this.config.ipScanRecordKeepDays = this.getDays(await settingService.get("ip_scan_validity"), 90);
    },
    getDays(res, defaultDays) {
      if (res.status === 200) {
        if (res.data === "") {
          return defaultDays;
        } else {
          return parseInt(res.data);
        }
      } else {
        return defaultDays;
      }
    },
    saveDays() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.saveLoading = true;
          let p = [];
          p.push(settingService.set("trap_validity", this.config.trapKeepDays));
          p.push(settingService.set("syslog_validity", this.config.syslogKeepDays));
          p.push(settingService.set("alarm_validity", this.config.alarmKeepDays));
          p.push(settingService.set("message_validity", this.config.messageKeepDays));
          p.push(settingService.set("outbound_record_validity", this.config.outboundRecordKeepDays));
          p.push(settingService.set("mqtt_forwarding_validity", this.config.mqttForwardingKeepDays));
          p.push(settingService.set("ip_scan_validity", this.config.ipScanRecordKeepDays));
          Promise.all(p).then(res => {
            this.unsave = false;
            this.$message({
              message: "保存完成",
              type: 'success'
            });
          }).catch((error) => {
            this.$errorTip("保存失败")
          }).finally(() => {
            this.saveLoading = false;
          });
        } else {
          return false;
        }
      });
    },
    manualClean() {
      this.cleanLoading = true;
      dataCleanService.manualClean().then(res => {
        if (res.status === 200) {
          this.$message({
            message: "清理完成，共清理数据 " + res.data + " 条",
            type: 'success'
          });
        } else {
          this.$errorTip(res.message)
        }
      }).finally(() =>
        this.cleanLoading = false
      )
    }
  }
};
