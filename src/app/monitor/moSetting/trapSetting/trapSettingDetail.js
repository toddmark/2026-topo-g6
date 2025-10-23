import trapSettingService from '@/api/monitor/trapSettingService.js';
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';
import { debounce } from "lodash";

export default {
  name: 'trapSettingDetail',
  components: {
    AlarmInput
  },
  props: {
    // 是否作为组件使用，page: 页面，component: 组件
    mode: {
      type: String,
      default: 'page',
    },
    ruleId: {
      type: [String, Number],
      default: '',
    },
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
        messageFormat: "",
        level: 1,
        oid: "",
        alarmSpecific: "",
        restoreConfig: {},
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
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
  computed: {
    isPage() {
      return this.mode === "page";
    },
    id() {
      return this.isPage ? this.$route.params.id : this.ruleId;
    },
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
    this.form.id = this.id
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
      this.$backPage({
        to: {
          name: "logRule",
        },
        close: true,
      });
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
