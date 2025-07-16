import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import moTemplateService from "@/api/monitor/moTemplateService.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';
import { getArray } from "@/utils/index";
import { debounce } from "lodash";

export default {
  name: 'alarmRuleDetail',
  components: {
    AlarmInput
  },
  data() {
    const validateExpressions = (rule, value, callback) => {
      this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
    };
    const validateRecoverExpressions = (rule, value, callback) => {
      if(this.form.customRecover) {
        this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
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
        enable: true,
        messageFormat: "",
        alarmDelay: 3,
        recoverDelay: 3,
        templates: null,
        // interval: 0,
        // catInterval: 0,
        // manualRecover: false,
        expressions: {},
        indicator: "",
        snapshotIndicator: null,
        customRecover: false,
        recoverExpressions: {},
        flag: "1",
        description: "",
        noticeMethodId: null,
        alarmEvent: null,
      },
      delayOptions: [{value:0, label:"0次"},{value:1, label:"1次"},{value:2, label:"2次"},{value:3, label:"3次"}],
      columns: [],
      rules: {
        indicator: [
          { required: true, message: '不能为空', trigger: 'change'  }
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
      templateOptions: [],
      noticeMethodOptions: []
    }
  },
  computed: {
    // 指标名称是视频质量分析
    isVideoInspect() {
      return this.form.indicator?.name === "video_inspect";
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
    this.form.resourceClass = this.$route.query.resourceClass
    this.form.id = this.$route.params.id
    this.queryNoticeMethodOptions()
    this.getNodeTemplateList()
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
                const items = getArray(res.data.items);
                this.columns = items.map(item => {
                  return {
                    ...item,
                    indicatorName: this.form.indicator.name,
                  }
                })
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          }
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
    getNodeTemplateList() {
      return moTemplateService.queryTemplateList({
        filters: [],
        pageNum: 1,
        pageSize: 10000,
        resourceClass: this.form.resourceClass
      }).then(res => {
        if (res.status == 200) {
          const templateList = res.data.rows
          this.templateOptions = []
          templateList && templateList.length > 0 && templateList.forEach(item => {
            this.templateOptions.push({
              label: item.label,
              value: item.id
            })
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "alarmRule",
          query: {
            resourceClass: this.form.resourceClass,
          },
        },
        close: true,
      });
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
    goAdd() {
      this.$toPage({
        name: "alarmRuleAdd",
        params: {
          resourceClass: this.form.resourceClass,
        },
      });
    },
  },
};
