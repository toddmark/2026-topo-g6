import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';

export default {
  name: 'alarmRuleDetail',
  components: {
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
        // interval: 0,
        // catInterval: 0,
        manualRecover: false,
        expressions: {},
        indicator: "",
        customRecover: false,
        recoverExpressions: {},
        flag: "1",
        description: "",
      },
      delayOptions: [{value:0, label:"0次"},{value:1, label:"1次"},{value:2, label:"2次"},{value:3, label:"3次"}],
      columns: [],
      rules: {
        label: [
          { required: true, message: '请输入规则名称', trigger: 'blur' }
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
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      status: 200,
    }
  },
  created() {
    this.form.resourceClass = this.$route.query.resourceClass
    this.form.id = this.$route.params.id
    this.getAlarmRule()
  },
  methods: {
    getAlarmRule() {
      alarmRuleService.getAlarmRule(this.form.id).then(res => {
        this.status = res.status
        if(res.status == 200) {
          this.form = res.data
          if(this.form.indicator) {
            metricsService.getMetrics(this.form.indicator.id).then(res => {
              if(res.status == 200) {
                this.columns = res.data.items
              } else {
                this.$message.error(res.message);
              }
            })
          }
        } else if(res.status != 404) {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'alarmRule'
      }, true)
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
      }, true)
    },
  },
};