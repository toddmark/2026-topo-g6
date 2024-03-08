import trapSettingService from '@/api/monitor/trapSettingService.js';
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { debounce } from "lodash";

export default {
  name: 'trapSettingDetail',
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
      status: 200,
      initialData: null,
      noticeMethodOptions: []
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
    this.init()
    this.queryNoticeMethodOptions()
  },
  methods: {
    init() {
      this.showfilterPanel = false
      trapSettingService.getTrapAlarm(this.form.id).then(res => {
        this.status = res.status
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
            this.initialData = JSON.stringify(this.form)
            this.showfilterPanel = true
          })
        } else if(res.status != 404) {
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
      this.$toPage({
        name: 'logRule'
      }, true)
    },
    goEdit() {
      this.$toPage({
        name: 'trapSettingEdit',
        params: {
          id: this.form.id
        }
      }, true)
    },
    goAdd() {
      this.$toPage({
        name: 'trapSettingAdd'
      })
    },
  },
};