import trapSettingService from '@/api/monitor/trapSettingService.js';
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { debounce } from "lodash";

export default {
  name: 'trapSettingEdit',
  components: {
  },
  data() {
    var validateAlarmConfig = (rule, value, callback) => {
      if(!value || !value.filters || value.filters.length === 0) {
        return callback(new Error('参数设置不能为空'));
      } else if(this.form.alarmConfig && this.form.alarmConfig.filters && this.form.alarmConfig.filters.length > 0) {
        for(let filter of this.form.alarmConfig.filters.values()) {
          if(filter.column == null || filter.column == '') {
            return callback(new Error('请填写OID'));
          } else if(filter.params == null || filter.params == '') {
            return callback(new Error('请填写阈值'));
          } 
        }
      }
      callback();
    };
    var validateRestoreConfig = (rule, value, callback) => {
      if(!value || !value.filters || value.filters.length === 0) {
        return callback(new Error('参数设置不能为空'));
      } else if(this.form.restoreConfig && this.form.restoreConfig.filters && this.form.restoreConfig.filters.length > 0) {
        for(let filter of this.form.restoreConfig.filters.values()) {
          if(filter.column == null || filter.column == '') {
            return callback(new Error('请填写OID'));
          } else if(filter.params == null || filter.params == '') {
            return callback(new Error('请填写阈值'));
          } 
        }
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
        restoreConfig: {},
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
        version: "",
        noticeMethodId: null
      },
      alarmEvent: [],
      restoreEvent: [],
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
        // alarmConfig: [
        //   { required: true, validator: validateAlarmConfig, trigger: 'change'  }
        // ],
        restoreConfig: [
          { required: true, validator: validateRestoreConfig, trigger: 'change'  }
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
        this.$watchPropsChange(['form', 'ips', 'oids', 'alarmEvent', 'restoreOids', 'restoreEvent'] )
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
          this.alarmEvent = this.form.alarmEvent != null && this.form.alarmEvent != ''? this.form.alarmEvent.split(','): []
          this.restoreEvent = this.form.restoreEvent != null && this.form.restoreEvent != ''? this.form.restoreEvent.split(','): []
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
          this.$toPage({
            name: 'logRule'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'logRule'
        }, true)
      }
    },
    save() {
      this.form.oid = this.oids?.join(',')
      this.form.restoreOid = this.restoreOids?.join(',')
      this.form.ip = this.ips?.join(',')
      this.form.alarmEvent = this.alarmEvent && this.alarmEvent.length > 0? this.alarmEvent.join(','): ""
      this.form.restoreEvent = this.restoreEvent && this.restoreEvent.length > 0? this.restoreEvent.join(','): ""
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