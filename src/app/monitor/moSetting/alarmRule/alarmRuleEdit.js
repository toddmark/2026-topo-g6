import faultAnalyzerService from '@/api/monitor/faultAnalyzerService.js';
import metricsService from '@/api/monitor/metricsService.js';
import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import moTemplateService from "@/api/monitor/moTemplateService.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';
import { getObject } from "@/utils/index";
import { debounce } from "lodash";
import { CMDB_VALUE } from "@/components/hite/filter-panel/components/utils/config";

export default {
  name: 'alarmRuleEdit',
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
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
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
      dialogIndicatorVisible: false,
      dialogSnapshotIndicatorVisible: false,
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
      },
      indicatorPage: [],

      dialogFaPkgVisible: false,
      faPkgTableConfig: {
        selectMode: "single",
        columns: [
          { name: "label", label: "分析器名称", width:120},
          { name: "resourceClass", label: "资源类型", type: 'meta', search: false, width:80},
          { name: "description", label: "描述", width:150, sortable:false },
          { name: "lastTime", label: "最后执行时间", type: Date, width:180, widthFixed: true},
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      faPkgPage: [],

      templateOptions: [],
      noticeMethodOptions: []
    }
  },
  computed: {
    // 指标名称是视频质量分析
    isVideoInspect() {
      return this.form.indicator?.name === "video_inspect";
    },
    // 指标多实例还是单实例
    indicatorType() {
      const indicator = getObject(this.form.indicator);
      return indicator.type;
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
    "form.indicator": {
      handler() {
        // 指标不是视频质量分析，那么清空告警驱动值
        if (!this.isVideoInspect) {
          this.form.alarmEvent = null;
        }
      },
      immediate: true,
    },
  },
  created() {
    this.form.resourceClass = this.$route.query.resourceClass
    this.form.id = this.$route.params.id
    this.queryNoticeMethodOptions()
    this.getNodeTemplateList()
    this.getAlarmRule().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
    getAlarmRule() {
      return new Promise((resolve, reject) => {
        alarmRuleService.getAlarmRule(this.form.id).then(res => {
          if(res.status == 200) {
            this.form = res.data
            if(this.form.indicator) {
              metricsService.getMetrics(this.form.indicator.id).then(res => {
                if(res.status == 200) {
                  this.columns = res.data.items
                  resolve()
                } else {
                  reject()
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            }
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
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
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "alarmRule",
              query: {
                resourceClass: this.form.resourceClass,
              },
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
            name: "alarmRule",
            query: {
              resourceClass: this.form.resourceClass,
            },
          },
          close: true,
        });
      }
    },
    goAdd() {
      this.$toPage({
        name: 'alarmRuleAdd',
        params: {
          resourceClass: this.form.resourceClass
        },
      })
    },
    closeIndicator() {
      this.form.indicator = null
    },
    clickIndicator(indicator) {
      const { resourceClass: selectClass, id } = indicator;
      this.$toPage({ name: "metricsDetail", params: { selectClass, id } });
    },
    closeSnapshotIndicator() {
      this.form.snapshotIndicator = null
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          const form = { ...this.form };

          if (form.noticeMethodId === "") {
            form.noticeMethodId = null;
          }

          if(form.faPkg){
            form.faPkgId = form.faPkg.id;
          }else{
            form.faPkgId = null;
          }

          // 选择资源信息，containCMDB为true，其他选项传false
          form.containCMDB = form.expressions.filters.some(
            (item) => item.compareType === CMDB_VALUE
          );

          alarmRuleService.editAlarmRule(form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              // this.$toPage({ name: 'alarmRule' }, true)
              this.getAlarmRule().then(res => {
                this.unsave = false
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.dialogIndicatorVisible = false
    },
    confirmSnapshotIndicator () {
      const selectedIndicator = this.$refs.snapshotIndicatorTable.getSelection()
      if (selectedIndicator == null) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.form.snapshotIndicator = selectedIndicator
      this.dialogSnapshotIndicatorVisible = false
    },
    openSnapshotIndicatorDialog() {
      this.indicatorTableConfig.pageNum = 1
      this.dialogSnapshotIndicatorVisible=true
    },
    clickFaPkg(item) {
      const { id } = item;
      this.$toPage({ name: "faultAnalyzerDetail", params: { id } });
    },
    closeFaPkg() {
      this.form.faPkg = null
    },
    openFaPkgDialog() {
      this.faPkgTableConfig.pageNum = 1
      this.dialogFaPkgVisible=true
    },
    getFaPkgList(config) {
      if(!config) {
        config = {filters: []}
      }
      faultAnalyzerService.queryFaultAnalyzerPageByResourceClass(this.form.resourceClass,config).then(res => {
        if(res.status == 200) {
          this.faPkgPage = res.data.rows
          this.faPkgTableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    confirmFaPkg () {
      const selectedFaPkg = this.$refs.faPkgTable.getSelection()
      if (selectedFaPkg == null) {
        this.$message({
          message: '请选择故障分析器',
          type: 'warning'
        });
        return
      }
      this.form.faPkg = selectedFaPkg
      this.dialogFaPkgVisible = false
    },
  },
};
