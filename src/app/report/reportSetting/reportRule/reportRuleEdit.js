import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import vcrontab from "vcrontab";

export default {
  name: 'reportRuleEdit',
  components: {
    vcrontab,
  },
  data() {
    let checkReportType = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请至少选择一项输出类型'));
      } else {
        callback();
      }
    }
    return {
      id: null,
      form: {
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
        name: "",
        nextTime: "",
        num: 0,
        reportTemplateId: null,
        reportType: "",
        status: "",
        exportType: [],
        description: "",
        updatedBy: "",
        updatedTime: ""
      },
      rules: {
        name: [
          { required: true, message: '请输入规则名称', trigger: 'blur' }
        ],
        category: [
          { required: true, message: '请选择报表类型', trigger: 'change' }
        ],
        reportTemplateId: [
          { required: true, message: '请选择报表模板', trigger: 'change' }
        ],
        reportType: [
          { validator: checkReportType, required: true, trigger: 'change' }
        ],
        num: [
          { required: true, message: '请选择范围', trigger: 'change' }
        ]
      },
      cronPopover: false,
      activeNames: ['1', '2', '3'],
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
          { name: "source", label: "模板来源", type:"enum", enum: "report_temp_source", width:80}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      selectedTemplate: null,
      initialData: null
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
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
      reportRuleService.queryReportRuleById(this.id).then(res => {
        if(res.status == 200) {
          this.form = res.data? res.data: {}
          this.$nextTick(() => {
            this.initialData = JSON.stringify(this.form)
          })
          reportTemplateService.queryReportTemplateById(this.form.reportTemplateId).then(res => {
            this.selectedTemplate = res.data
            this.reportTemplateName = this.selectedTemplate.name
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getReportTemplateList(config) {
      reportTemplateService.queryReportTemplateList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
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
      this.$refs.form.validate((valid) => {
        if (valid) {
          reportRuleService.editReportRule(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              // this.$toPage({name: 'reportRule'}, true)
              this.getData()
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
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
  },
};