import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { debounce } from "lodash";

export default {
  name: 'reportRuleDetail',
  components: {
    resourceMeta,
    resourcePicker
  },
  data() {
    const checkStartTime = (rule, value, callback) => {
      if (value == null || value === '') {
        callback(new Error('请选择开始时间'));
      } else if(this.form.endTime == null || this.form.endTime === '') {
        callback(new Error('请选择结束时间'));
      // } else if(this.form.cycleType != 'day' && this.form.cycleType != 'custom') {
      //   if(this.form.startDay == null || this.form.startDay == '') {
      //     callback(new Error('请选择开始时间'));
      //   }else if(this.form.endDay == null || this.form.endDay == '') {
      //     callback(new Error('请选择结束时间'));
      //   } else {
      //     callback();
      //   }
      } else {
        callback();
      }
    }
    return {
      id: null,
      form: {
        name: "",
        createdBy: "",
        createdTime: "",
        cycleType: "",
        category: "",
        flag: "",
        enable: "",
        id: 0,
        lastTime: "",
        mode: "",
        // startDay: null,
        startTime: '',
        // endDay: null,
        endTime: '',
        reportTemplateId: null,
        status: "",
        description: "",
        updatedBy: "",
        updatedTime: "",
        noticeMethodId: null,
        params: {},
        paramsList: []
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        reportTemplateId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        mode: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        cycleType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        startTime: [
          { validator: checkStartTime, required: true, trigger: 'change' }
        ],
        noticeMethodId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      rulesParam: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        reportTemplateId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        mode: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        cycleType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        startTime: [
          { validator: checkStartTime, required: true, trigger: 'change' }
        ],
        noticeMethodId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      reportTemplateName: '',
      selectedTemplate: null,
      cycleTypeOptions: [{
          label: '日',
          value: 'day'
        }, {
          label: '周',
          value: 'week'
        }, {
          label: '月',
          value: 'month'
        }, {
          label: '自定义',
          value: 'custom'
        },
      ],
      startPickerOptions: {
        disabledDate: (time) => {
          return time.getTime() > new Date(this.form.endTime).getTime();
        },
      },
      endPickerOptions: {
        disabledDate: (time) => {
          return time.getTime() < new Date(this.form.startTime).getTime();
        },
      },
      childFilter: {},
      filters: {},
      noticeMethodOption: [],
      showParams: true
    }
  },
  watch: {
    "form.name": {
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
  computed: {
    ipRangeRole() {
      return this.$store.getters.userInfo.ipRange.length > 0;
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
    this.getNoticeMethods()
  },
  methods: {
    getData() {
      reportRuleService.queryReportRuleById(this.id).then(res => {
        if(res.status == 200) {
          this.form = res.data? res.data: {}
          this.$set(this.form, 'params', {})
          reportTemplateService.queryReportTemplateById(this.form.reportTemplateId).then(res => {
            if(res.status == 200) {
              this.selectedTemplate = res.data
              this.showParams = false
              this.childFilter = {}
              this.filters = {}
              this.rules = JSON.parse(JSON.stringify(this.rulesParam))
              this.selectedTemplate.paramsList.forEach(p => {
                const paramValues = this.form.paramsList.find(param => param.name === p.name)
                if(p.type == 'ResourceClass') {
                  let value = ''
                  if(paramValues != null) {
                    value = paramValues.value != null && typeof paramValues.value == 'string' && paramValues.value.split(',').length > 0? paramValues.value.split(','): paramValues.value
                  }
                  this.$set(this.form.params, p.name, value)
                  if(p.meta && p.meta.split(',').length > 0) {
                    // this.childFilter[p.name] = p.meta
                    this.$set(this.childFilter, p.name, p.meta)
                  }
                  if(p.required) {
                    this.rules['params.' + p.name] = [
                      { required: true, message: '不能为空', trigger: 'change' }
                    ]
                  }
                } else if(p.type == 'Resource') {
                  let value = paramValues.value
                  if(paramValues.multiple) {
                    if(paramValues.value != null && paramValues.value !== '') {
                      value = paramValues.value.split(',')
                    } else if(paramValues.value == null || paramValues.value === '') {
                      value = []
                    }
                  }
                  this.$set(this.form.params, p.name, value)
                  let filters = []
                  if(p.meta && p.meta.split(',').length > 0) {
                    filters.push({
                      column: 'metaClass',
                      comparison: 'IN',
                      params: p.meta
                    })
                  }
                  if(p.filters) {
                    filters.push(...p.filters)
                  }
                  if(filters.length > 0) {
                    this.$set(this.filters, p.name, filters)
                  }
                  if(p.required) {
                    this.rules['params.' + p.name] = [
                      { required: true, message: '不能为空', trigger: 'change' }
                    ]
                  }
                } else if(p.type == 'String') {
                  this.$set(this.form.params, p.name, paramValues.value)
                  if(p.required) {
                    this.rules['params.' + p.name] = [
                      { required: true, message: '不能为空', trigger: 'blur' }
                    ]
                  }
                } else if(p.type == 'Number') {
                  this.$set(this.form.params, p.name, paramValues.value)
                  if(p.required) {
                    this.rules['params.' + p.name] = [
                      { required: true, message: '不能为空', trigger: 'change' }
                    ]
                  }
                } else if(p.type == 'Date') {
                  this.$set(this.form.params, p.name, paramValues.value)
                  if(p.required) {
                    this.rules['params.' + p.name] = [
                      { required: true, message: '不能为空', trigger: 'change' }
                    ]
                  }
                }
              })
              this.form.reportTemplateId = this.selectedTemplate.id
              this.reportTemplateName = this.selectedTemplate.name
              this.$nextTick(() => {
                this.showParams = true
              })
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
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
          name: "reportRule",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage({
        name: 'reportRuleEdit',
        params: {
          id: this.id
        }
      }, true)
    },
    reportRuleAdd() {
      this.$toPage({
        name: 'reportRuleAdd'
      });
    },
    getNoticeMethods() {
      const config = {
        pageNum: 1,
        pageSize: 1000,
        filters: [],
        sort: {
          column: "updatedTime",
          order: "desc"
        },
        noticeType: "report"
      }

      return noticeMethodService.queryConfigList(config).then(res => {
        if (res.status == 200) {
          const rows = res.data.rows || []
          this.noticeMethodOption = []
          rows.forEach(item => {
            this.noticeMethodOption.push({
              label: item.label,
              value: item.id,
              noticeMethod: item.noticeMethod
            })
          })
        } else {
          this.$errorTip(res.message);
        }
      });
    }
  },
};
