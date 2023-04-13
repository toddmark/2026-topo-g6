import CasCader from '@/app/components/cascader'
import metricsService from '@/api/monitor/moSetting/metrics/metricsService.js';
import alarmRuleService from '@/api/monitor/moSetting/alarmRule/alarmRuleService.js';

export default {
  name: 'alarmRuleDetail',
  components: {
    CasCader
  },
  data() {
    var validateExpressions = (rule, value, callback) => {
      if(!this.form.expressions.filters || this.form.expressions.filters.length === 0) {
        callback(new Error('请添加指标项'));
      }
      callback();
    };
    var validateRecoverExpressions = (rule, value, callback) => {
      if(this.form.customRecover && (!this.form.recoverExpressions.filters || this.form.recoverExpressions.filters.length === 0)) {
        callback(new Error('请添加指标项'));
      }
      callback();
    };
    return {
      root: "",
      form: {
        id: '',
        label: "",
        resourceClass: "",
        type: "",
        level: 0,
        alarmDelay: 0,
        recoverDelay: 0,
        interval: 0,
        catInterval: 0,
        manualRecover: false,
        expressions: {},
        indicator: "",
        indicatorLabel: "",
        customRecover: false,
        recoverExpressions: {},
        flag: "1",
        description: "",
      },
      columns: [],
      rules: {
        label: [
          { required: true, message: '请输入规则名称', trigger: 'blur' }
        ],
        alarmDelay: [
          { required: true, message: '请输入延迟次数', trigger: 'blur'  }
        ],
        recoverDelay: [
          { required: true, message: '请输入恢复次数', trigger: 'blur'  }
        ],
        indicator: [
          { required: true, message: '请输入指标', trigger: 'change'  }
        ],
        expressions: [
          { required: true, validator: validateExpressions, trigger: 'change'  }
        ],
        recoverExpressions: [
          { required: true, validator: validateRecoverExpressions, trigger: 'change'  }
        ],
      },
      resourceList: null,
      activeNames: ['1', '2', '3'],
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
    }
  },
  created() {
    this.form.resourceClass = this.$route.query.resourceClass
    this.form.id = this.$route.params.id
    this.resourceList = this.$store.getters.resourceInfo
    this.getAlarmRule()
  },
  methods: {
    getAlarmRule() {
      alarmRuleService.getAlarmRule(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          // if(this.form.indicator) {
          //   metricsService.getMetrics
          // }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'alarmRuleEdit',
        query: {
          resourceClass: this.form.resourceClass
        },
        params: {
          id: this.form.id
        }
      })
    },
  },
};