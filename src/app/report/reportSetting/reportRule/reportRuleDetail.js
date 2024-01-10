import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import { debounce } from "lodash";

export default {
  name: 'reportRuleDetail',
  components: {
  },
  data() {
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
    getData() {
      reportRuleService.queryReportRuleById(this.id).then(res => {
        if(res.status == 200) {
          this.form = res.data? res.data: {}
          reportTemplateService.queryReportTemplateById(this.form.reportTemplateId).then(res => {
            if(res.status == 200) {
              this.selectedTemplate = res.data
              this.reportTemplateName = this.selectedTemplate.name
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
      this.$toPage({
        name: 'reportRule'
      }, true)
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
  },
};