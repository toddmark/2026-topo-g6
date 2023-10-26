import trapSettingService from '@/api/monitor/trapSettingService.js';

export default {
  name: 'trapSettingEdit',
  components: {
  },
  data() {
    var validateAlarmConfig = (rule, value, callback) => {
      if(this.form.alarmConfig && this.form.alarmConfig.filters && this.form.alarmConfig.filters.length > 0) {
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
      if(this.form.restoreConfig && this.form.restoreConfig.filters && this.form.restoreConfig.filters.length > 0) {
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
        enable: false,
        ip: "",
        label: "",
        level: 1,
        oid: "",
        restoreConfig: {},
        trapType: "",
        version: ""
      },
      oids: [],
      ips: [],
      rules: {
        label: [
          { required: true, message: '请输入规则名称', trigger: 'blur' }
        ],
        version: [
          { required: true, message: '请选择SNMP版本', trigger: 'change'  }
        ],
        trapType: [
          { required: true, message: '请选择Trap类型', trigger: 'change'  }
        ],
        level: [
          { required: true, message: '请选择告警等级', trigger: 'change'  }
        ],
        alarmConfig: [
          { validator: validateAlarmConfig, trigger: 'change'  }
        ],
        restoreConfig: [
          { validator: validateRestoreConfig, trigger: 'change'  }
        ],
      },
      snmpOptions: [{
        label: 'V1',
        value: 'V1'
      }, {
        label: 'V2C',
        value: 'V2C'
      }],
      oidOptions: [],
      showfilterPanel: true,
      initialData: null
    }
  },
  created() {
    this.form.id = this.$route.params.id
    this.init()
  },
  methods: {
    init() {
      this.showfilterPanel = false
      trapSettingService.getTrapAlarm(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.oids = this.form.oid != null && this.form.oid != ''? this.form.oid.split(','): []
          this.oidOptions = []
          this.oids.forEach(p => {
            this.oidOptions.push({
              label: p,
              value: p
            })
          })
          this.ips = this.form.ip != null && this.form.ip != ''? this.form.ip.split(','): []
          this.$nextTick(() => {
          //   this.initialData = JSON.stringify(this.form)
            this.showfilterPanel = true
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      // if(JSON.stringify(this.form) !== this.initialData) {
      //   this.$confirm('有数据未保存，要返回吗?', '提示', {
      //     confirmButtonText: '继续',
      //     cancelButtonText: '取消',
      //     type: 'warning'
      //   }).then(() => {
      //     this.$toPage({
      //       name: 'trapSetting'
      //     }, true)
      //   }).catch(() => {
      //     this.$message({
      //       type: 'info',
      //       message: '已取消操作'
      //     })
      //   })
      // } else {
        this.$toPage({
          name: 'trapSetting'
        }, true)
      // }
    },
    save() {
      this.form.oid = this.oids?.join(',')
      this.form.ip = this.ips?.join(',')
      this.$refs.form.validate((valid) => {
        if (valid) {
          trapSettingService.editTrapAlarm(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'                                
              });
              this.init()
            } else {
              this.$message.error(res.message);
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
    }
  },
};