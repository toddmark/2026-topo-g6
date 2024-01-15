import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import vcrontab from '@/components/element-admin/Crontab';
import { debounce } from "lodash";

export default {
  name: 'reportRuleEdit',
  components: {
    vcrontab,
  },
  data() {
    const checkReportType = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请至少选择一项输出类型'));
      } else {
        callback();
      }
    }
    const checkStartTime = (rule, value, callback) => {
      if (value == null || value === '') {
        callback(new Error('请选择开始时间'));
      } else if(this.form.endTime == null || this.form.endTime === '') {
        callback(new Error('请选择结束时间'));
      } else if(this.form.cycleType != 'day' && this.form.cycleType != 'custom') {
        if(this.form.startDay == null || this.form.startDay == '') {
          callback(new Error('请选择开始时间'));
        }else if(this.form.endDay == null || this.form.endDay == '') {
          callback(new Error('请选择结束时间'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    return {
      id: null,
      form: {
        name: "",
        category: "",
        createdBy: "",
        createdTime: "",
        cron: "",
        cycleType: "",
        flag: "",
        enable: "",
        id: 0,
        lastTime: "",
        mode: "",
        startDay: null,
        startTime: '',
        endDay: null,
        endTime: '',
        reportTemplateId: null,
        reportType: "HTML",
        status: "",
        exportType: [],
        description: "",
        updatedBy: "",
        updatedTime: ""
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        category: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        reportTemplateId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        mode: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        cron: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        reportType: [
          { validator: checkReportType, required: true, trigger: 'change' }
        ],
        cycleType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        startTime: [
          { validator: checkStartTime, required: true, trigger: 'change' }
        ],
      },
      cronPopover: false,
      dialogReportTemplateVisible: false,
      reportTemplateName: '',
      config: {
        pageNum: 1,
        pageSize: 15
      },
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
      initialData: null,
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
      weekOptions: [{
        label: '周一',
        value: 1
      }, {
        label: '周二',
        value: 2
      }, {
        label: '周三',
        value: 3
      }, {
        label: '周四',
        value: 4
      }, {
        label: '周五',
        value: 5
      }, {
        label: '周六',
        value: 6
      }, {
        label: '周日',
        value: 7
      }],
      monthOptions: [
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 },
        { label: '5', value: 5 },
        { label: '6', value: 6 },
        { label: '7', value: 7 },
        { label: '8', value: 8 },
        { label: '9', value: 9 },
        { label: '10', value: 10 },
        { label: '11', value: 11 },
        { label: '12', value: 12 },
        { label: '13', value: 13 },
        { label: '14', value: 14 },
        { label: '15', value: 15 },
        { label: '16', value: 16 },
        { label: '17', value: 17 },
        { label: '18', value: 18 },
        { label: '19', value: 19 },
        { label: '20', value: 20 },
        { label: '21', value: 21 },
        { label: '22', value: 22 },
        { label: '23', value: 23 },
        { label: '24', value: 24 },
        { label: '25', value: 25 },
        { label: '26', value: 26 },
        { label: '27', value: 27 },
        { label: '28', value: 28 },
        { label: '29', value: 29 },
        { label: '30', value: 30 },
        { label: '31', value: 31 }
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
  created() {
    this.id = this.$route.params.id
    this.getData().then(() => {
      this.$nextTick(() => {
        this.initialData = JSON.stringify(this.form)
        this.$watchPropsChange(['form'] )
      })
    })
  },
  computed: {
    outerExportType: { // 解决el-checkout-group v-model值不能点引用的问题
      get() {
        return !this.form.reportType? []: this.form.reportType.split(',')
      },
      set(v) {
        this.form.reportType = v.join(',')
      }
    },
    cycleOptions() {
      let mark = ''
      switch(this.form.cycleType) {
        case 'day':
          mark = '日'
          break
        case 'week':
          mark = '周'
          break
        case 'month':
          mark = '月'
          break
        case 'quarter':
          mark = '季'
          break
        default:
          mark = '年'
          break
      }
      return [{
        label: '当' + mark + '(0)',
        value: 0
      }, {
        label: '前一' + mark + '(1)',
        value: 1
      }, {
        label: '前两' + mark + '(2)',
        value: 2
      }]
    }
  },
  methods: {
    changeCron(val){
      this.form.cron = val
    },
    getData() {
      return new Promise((resolve, reject) => {
        reportRuleService.queryReportRuleById(this.id).then(res => {
          if(res.status == 200) {
            this.form = res.data? res.data: {}
            // this.$nextTick(() => {
            //   this.initialData = JSON.stringify(this.form)
            // })
            reportTemplateService.queryReportTemplateById(this.form.reportTemplateId).then(res => {
              if (res.status === 200) {
                this.selectedTemplate = res.data
                this.reportTemplateName = this.selectedTemplate.name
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
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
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
      try{
        this.$refs.form.validate((valid) => {
          if (valid) {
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
    confirmAccount() {
      this.selectedTemplate = this.$refs.table.getSelection()
      if (this.selectedTemplate == null) {
        this.$message({
          message: '请选择模板',
          type: 'warning'
        });
        return
      }
      this.form.reportTemplateId = this.selectedTemplate.id
      this.reportTemplateName = this.selectedTemplate.name
      this.dialogReportTemplateVisible = false
      // this.$refs.table.setCurrentRow()
    },
    cycleTypeChange(val) {
      if(val == 'week' || val == 'month') {
        this.form.startDay = 1
        if(val == 'week') {
          this.form.endDay = 7
        } else {
          this.form.endDay = 31
        }
        this.form.startTime = ''
        this.form.endTime = ''
      } else {
        this.form.startDay = null
        this.form.endDay = null
        this.form.startTime = ''
        this.form.endTime = ''
      }
    },
  },
};