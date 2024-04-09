import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { debounce } from "lodash";

export default {
  name: 'reportRuleEdit',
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
      dialogReportTemplateVisible: false,
      reportTemplateName: '',
      tableConfig: {
        selectMode: "single",
        refresh: {
          topics: "report_template_change"
        },
        columns:[
          { name: "name", label: "模板名称", width:120}, 
          { name: "version", label: "模板版本", width:80}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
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
      // weekOptions: [{
      //   label: '周一',
      //   value: 1
      // }, {
      //   label: '周二',
      //   value: 2
      // }, {
      //   label: '周三',
      //   value: 3
      // }, {
      //   label: '周四',
      //   value: 4
      // }, {
      //   label: '周五',
      //   value: 5
      // }, {
      //   label: '周六',
      //   value: 6
      // }, {
      //   label: '周日',
      //   value: 7
      // }],
      // monthOptions: [
      //   { label: '1', value: 1 },
      //   { label: '2', value: 2 },
      //   { label: '3', value: 3 },
      //   { label: '4', value: 4 },
      //   { label: '5', value: 5 },
      //   { label: '6', value: 6 },
      //   { label: '7', value: 7 },
      //   { label: '8', value: 8 },
      //   { label: '9', value: 9 },
      //   { label: '10', value: 10 },
      //   { label: '11', value: 11 },
      //   { label: '12', value: 12 },
      //   { label: '13', value: 13 },
      //   { label: '14', value: 14 },
      //   { label: '15', value: 15 },
      //   { label: '16', value: 16 },
      //   { label: '17', value: 17 },
      //   { label: '18', value: 18 },
      //   { label: '19', value: 19 },
      //   { label: '20', value: 20 },
      //   { label: '21', value: 21 },
      //   { label: '22', value: 22 },
      //   { label: '23', value: 23 },
      //   { label: '24', value: 24 },
      //   { label: '25', value: 25 },
      //   { label: '26', value: 26 },
      //   { label: '27', value: 27 },
      //   { label: '28', value: 28 },
      //   { label: '29', value: 29 },
      //   { label: '30', value: 30 },
      //   { label: '31', value: 31 }
      // ],
      startPickerOptions: {
        disabledDate: (time) => {
          return time.getTime() > new Date(this.__formatTime(this.form.endTime, 'yyyy-MM-DD') + ' 00:00:00').getTime();
        },
      },
      endPickerOptions: {
        disabledDate: (time) => {
          return time.getTime() < new Date(this.__formatTime(this.form.startTime, 'yyyy-MM-DD') + ' 00:00:00').getTime();
        },
      },
      childFilter: {},
      filters: {},
      noticeMethodOption: [],
      showParams: true,
      paramRelations: []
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
  },
  created() {
    this.id = this.$route.params.id
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
    this.getNoticeMethods()
  },
  methods: {
    getData() {
      return new Promise((resolve, reject) => {
        reportRuleService.queryReportRuleById(this.id).then(res => {
          if(res.status == 200) {
            this.form = res.data? res.data: {}
            reportTemplateService.queryReportTemplateById(this.form.reportTemplateId).then(res => {
              if (res.status === 200) {
                this.selectedTemplate = res.data
                this.showParams = false
                this.childFilter = {}
                this.filters = {}
                this.rules = {...this.rulesParam}
                this.paramRelations = []
                this.$set(this.form, 'params', {})
                this.selectedTemplate.paramsList.forEach(p => {
                  if(p.relation != null && p.relation !== '') {
                    this.paramRelations.push(p.relation)
                  }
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
                resolve()
              } else {
                reject()
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },
    getReportTemplateList(config) {
      reportTemplateService.queryReportTemplateList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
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
          this.$toPage({
            name: 'reportRule'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'reportRule'
        }, true)
      }
    },
    reportRuleAdd() {
      this.$toPage({
        name: 'reportRuleAdd'
      });
    },
    save() {
      this.form.paramsList = []
      if(this.selectedTemplate && this.selectedTemplate.paramsList != null && this.selectedTemplate.paramsList.length > 0) {
        this.selectedTemplate.paramsList.forEach(p => {
          let value = this.form.params[p.name]
          if(p.type == 'Resource' && p.multiple && this.form.params[p.name] != null) {
            if(this.form.params[p.name].length > 0) {
              value = this.form.params[p.name].join(',')
            } else {
              value = ''
            }
          }
          if(p.type == 'ResourceClass' && p.multiple && this.form.params[p.name] != null && this.form.params[p.name] !== '') {
            value = this.form.params[p.name].join(',')
          }
          this.form.paramsList.push({
            ...p,
            value: value
          })
        })
      }
      try{
        this.$refs.form.validate((valid) => {
          if (valid) {
            if(this.form.cycleType == 'custom' && (new Date(this.form.startTime).getTime() >= new Date(this.form.endTime).getTime())) {
              this.$message({
                message: '自定义开始时间不能晚于或等于结束时间',
                type: 'warning'
              });
              return
            }
            if(this.paramRelations && this.paramRelations.length > 0) {
              let flag = false
              for(let relate of this.paramRelations) {
                const rs = relate.split(',')
                console.log('this.form.params:', this.form.params);
                for(const r of rs) {
                  const param = this.selectedTemplate.paramsList.find(p => p.name == r)
                  if(param.multiple) {
                    if(this.form.params[r] && this.form.params[r].length > 0) {
                      flag = true
                    }
                  } else {
                    if(this.form.params[r] != null && this.form.params[r] !== '') {
                      flag = true
                    }
                  }
                }
              }
              if(!flag) {
                for(let relate of this.paramRelations) {
                  const rs = relate.split(',')
                  const params = this.selectedTemplate.paramsList.filter(p => rs.includes(p.name))
                  this.$message({
                    message: '参数'+params.map(p => p.label).join(',')+'至少要填一项',
                    type: 'warning'
                  });
                  return
                }
              }
            }
            if(this.form.cycleType == 'custom') {
              this.form.mode = '1'
            } else {
              this.form.mode = '2'
            }
            reportRuleService.editReportRule(this.form).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
                this.getData().then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                });
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            return false;
          }
        });

      } catch(err) {
        console.log('err:', err);
      }
    },
    openReportTemplateDialog() {
      this.dialogReportTemplateVisible = true
      this.$nextTick(() => {
        // this.$refs.table.setCurrentRow(this.selectedTemplate);
      })
    },
    confirmReportTemplate() {
      const selection = this.$refs.table.getSelection()
      if (selection == null) {
        this.$message({
          message: '请选择模板',
          type: 'warning'
        });
        return
      }
      this.selectedTemplate = selection
      this.showParams = false
      this.childFilter = {}
      this.filters = {}
      this.rules = {...this.rulesParam}
      this.paramRelations = []
      this.$set(this.form, 'params', {})
      this.selectedTemplate.paramsList.forEach(p => {
        if(p.relation != null && p.relation !== '') {
          this.paramRelations.push(p.relation)
        }
        if(p.type == 'ResourceClass') {        
          this.$set(this.form.params, p.name, '')
          if(p.meta && p.meta.split(',').length > 0) {
            this.$set(this.childFilter, p.name, p.meta)
          }
          if(p.required) {
            this.rules['params.' + p.name] = [
              { required: true, message: '不能为空', trigger: 'change' }
            ]
          }
        } else if(p.type == 'Resource') {
          if(p.multiple) {
            this.$set(this.form.params, p.name, [])
          } else {
            this.$set(this.form.params, p.name, null)
          }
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
          this.$set(this.form.params, p.name, '')
          if(p.required) {
            this.rules['params.' + p.name] = [
              { required: true, message: '不能为空', trigger: 'blur' }
            ]
          }
        } else if(p.type == 'Number') {
          this.$set(this.form.params, p.name, null)
          if(p.required) {
            this.rules['params.' + p.name] = [
              { required: true, message: '不能为空', trigger: 'change' }
            ]
          }
        } else if(p.type == 'Date') {
          this.$set(this.form.params, p.name, null)
          if(p.required) {
            this.rules['params.' + p.name] = [
              { required: true, message: '不能为空', trigger: 'change' }
            ]
          }
        } else if(p.type == 'hidden') {
          this.$set(this.form.params, p.name, p.value)
          if(p.required) {
            this.rules['params.' + p.name] = [
              { required: true, message: '不能为空', trigger: 'change' }
            ]
          }
        }
      })
      this.form.reportTemplateId = this.selectedTemplate.id
      this.form.category = this.selectedTemplate.category
      this.reportTemplateName = this.selectedTemplate.name
      this.dialogReportTemplateVisible = false
      this.$nextTick(() => {
        this.showParams = true
      })
    },
    cycleTypeChange(val) {
      if(val == 'week' || val == 'month') {
        // this.form.startDay = 1
        // if(val == 'week') {
        //   this.form.endDay = 7
        // } else {
        //   this.form.endDay = 31
        // }
        this.form.startTime = ''
        this.form.endTime = ''
      } else {
        // this.form.startDay = null
        // this.form.endDay = null
        this.form.startTime = ''
        this.form.endTime = ''
      }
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