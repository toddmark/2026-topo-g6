import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';

export default {
  name: 'alarmRuleEdit',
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
      activeNames: ['1', '2', '3'],
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      dialogIndicatorVisible: false,
      showfilterPanel: true,
      indicatorTableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80}, 
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      indicatorPage: [],
      initialData: null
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
        if(res.status == 200) {
          this.form = res.data
          this.$nextTick(() => {
            this.initialData = JSON.stringify(this.form)
          })
          if(this.form.indicator) {
            metricsService.getMetrics(this.form.indicator.id).then(res => {
              if(res.status == 200) {
                this.columns = res.data.items
              } else {
                this.$message.error(res.message);
              }
            })
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getIndicatorList(config) {
      if(!config) {
        config = {filters: []}
      }
      config['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows
          this.indicatorTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'alarmRule'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'alarmRule'
        }, true)
      }
    },
    closeIndicator() {
      this.form.indicator = null
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          alarmRuleService.editAlarmRule(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'                                
              });
              // this.$toPage({ name: 'alarmRule' }, true)
              this.getAlarmRule()
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
    confirmIndicator () {
      const selectedIndicator = this.$refs.indicatorTable.getSelection()
      if (selectedIndicator == null) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.showfilterPanel = false
      this.form.indicator = selectedIndicator
      metricsService.getMetrics(selectedIndicator.id).then(res => {
        if(res.status == 200) {
          this.columns = res.data.items
          this.showfilterPanel = true
        } else {
          this.$message.error(res.message);
        }
      })
      this.dialogIndicatorVisible = false
    },
  },
};