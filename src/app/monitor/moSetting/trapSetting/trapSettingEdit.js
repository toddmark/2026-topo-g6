import trapSettingService from '@/api/monitor/trapSettingService.js';
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';
import { debounce } from "lodash";

export default {
  name: 'trapSettingEdit',
  components: {
    AlarmInput
  },
  data() {
    var validateAlarmConfig = (rule, value, callback) => {
      if(this.form.alarmConfig && this.form.alarmConfig.filters && this.form.alarmConfig.filters.length > 0) {
        this._filterPanelValidator({expressions: value, columnName: 'OID', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
      }
      callback();
    };
    var validateRestoreConfig = (rule, value, callback) => {
      if(this.form.restoreConfig && this.form.restoreConfig.filters && this.form.restoreConfig.filters.length > 0) {
        this._filterPanelValidator({expressions: value, columnName: 'OID', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
      }
      callback();
    };
    return {
      form: {
        alarmConfig: {},
        enable: true,
        ip: "",
        label: "",
        flag: "",
        level: 1,
        oid: "",
        alarmSpecific: "",
        restoreConfig: {},
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
        timing: false,
        restoreSpecific: "",
        version: "",
        noticeMethodId: null
      },
      oids: [],
      restoreOids: [],
      ips: [],
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        version: [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
        alarmConfig: [
          { required: false, validator: validateAlarmConfig, trigger: 'change'  }
        ],
        restoreConfig: [
          { required: false, validator: validateRestoreConfig, trigger: 'change'  }
        ],
        timeout: [
          {
            required: true,
            type: "number",
            min: 1,
            message: "不能为空，且时间范围在1-168小时",
            trigger: ["change", "blur"],
          },
        ],
      },
      snmpOptions: [{
        label: 'V1',
        value: 'V1'
      }, {
        label: 'V2C/V3',
        value: 'V2C'
      }],
      oidOptions: [],
      restoreOidOptions: [],
      showfilterPanel: true,
      noticeMethodOptions: [],
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.init().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'ips', 'oids', 'restoreOids'] )
      })
    })
    this.queryNoticeMethodOptions()
  },
  methods: {
    init() {
      this.showfilterPanel = false
      return trapSettingService.getTrapAlarm(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.form.timeout = this.__isNotEmpty(this.form.timeout)
            ? this.form.timeout
            : void 0;
          this.oids = this.form.oid != null && this.form.oid != ''? this.form.oid.split(','): []
          this.restoreOids = this.form.restoreOid != null && this.form.restoreOid != ''? this.form.restoreOid.split(','): []
          this.oidOptions = []
          this.oids.forEach(p => {
            this.oidOptions.push({
              label: p,
              value: p
            })
          })
          this.restoreOidOptions = []
          this.restoreOids.forEach(p => {
            this.restoreOidOptions.push({
              label: p,
              value: p
            })
          })
          this.ips = this.form.ip != null && this.form.ip != ''? this.form.ip.split(','): []
          this.$nextTick(() => {
            this.showfilterPanel = true
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.noticeMethodOptions = res.data.rows.map(
            (item) => {
              return {
                label: item.label,
                value: item.id,
              };
            }
          );
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "logRule",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "logRule",
          },
          close: true,
        });
      }
    },
    save() {
      this.form.oid = this.oids?.join(',')
      this.form.restoreOid = this.restoreOids?.join(',')
      this.form.ip = this.ips?.join(',')
      this.$refs.form.validate((valid) => {
        if (valid) {
          if(!this.form.restoreCustom && this.form.restoreConfig) {
            this.form.restoreConfig.filters = []
          }
          if (this.form.noticeMethodId === "") {
            this.form.noticeMethodId = null;
          }
          trapSettingService.editTrapAlarm(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.init().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    goAdd() {
      this.$toPage({
        name: 'trapSettingAdd'
      })
    },
    changeOidOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.oidOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.oidOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
    changeRestoreOidOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.restoreOidOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.restoreOidOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
  },
};
