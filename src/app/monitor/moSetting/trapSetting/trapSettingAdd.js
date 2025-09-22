import trapSettingService from '@/api/monitor/trapSettingService.js';
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';

export default {
  name: 'trapSettingAdd',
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
        alarmConfig: {
          filters:[]
        },
        enable: true,
        ip: "",
        label: "",
        flag: "1",
        messageFormat: "${资源名称} ${IP} ${告警规则}，当前值：${当前值}",
        level: 1,
        oid: "",
        alarmSpecific: "",
        restoreConfig: {
          filters:[]
        },
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
        timing: false,
        restoreSpecific: "",
        version: "V1",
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
            message: "不能为空",
            trigger: "change",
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
      noticeMethodOptions: [],
      first: true,
      showAlarmConfig: true
    }
  },
  activated() {
    !this.first && this.init()
  },
  created() {
    this.init()
    this.first = false
  },
  mounted() {
    this.queryNoticeMethodOptions().finally(() => {
      this.$nextTick(() => {
        // watch props change after response of request
        this.$watchPropsChange([
          "form",
          "ips",
          "oids",
          "restoreOids",
        ]);
      });
    });
  },
  methods: {
    init() {
      if(this.$route.query.oid != null && this.$route.query.oid !== '') {
        this.form.oid = this.$route.query.oid
      }
      if(this.$route.query.version != null && this.$route.query.version !== '') {
        this.form.version = this.$route.query.version
      }
      if(this.$route.query.manageIp != null && this.$route.query.manageIp !== '') {
        this.form.ip = this.$route.query.manageIp
      }
      if (this.$route.query.specificTrap != null && this.$route.query.specificTrap !== '') {
        this.form.alarmSpecific = this.$route.query.specificTrap;
      }
      this.oids = this.form.oid != null && this.form.oid != ''? this.form.oid.split(','): []
      this.ips = this.form.ip != null && this.form.ip != ''? this.form.ip.split(','): []
      const params = this.$route.query.params
      if(params) {
        this.showAlarmConfig = false
        const paramsObj = JSON.parse(params)
        this.form.alarmConfig = {
          filters: [
            {
              column: paramsObj.oid,
              params: paramsObj.value,
              filters: [],
              condition: "OR",
              comparison: "EQ"
            },
          ]
        }
        this.$nextTick(() => {
          this.showAlarmConfig = true
        })
      }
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
          let systemNoticeMethod = null;

          this.noticeMethodOptions = res.data.rows.map(
            (item) => {
              if (item.flag === "0") {
                systemNoticeMethod = item;
              }

              return {
                label: item.label,
                value: item.id,
              };
            }
          );

          if (systemNoticeMethod) {
            this.form.noticeMethodId = systemNoticeMethod.id;
          }
        } else {
          this.$errorTip(res.message);
        }
      });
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
          trapSettingService.saveTrapAlarm(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.$toPage({
                name: 'trapSettingEdit',
                params: {
                  id: res.data
                }
              }, true)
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
