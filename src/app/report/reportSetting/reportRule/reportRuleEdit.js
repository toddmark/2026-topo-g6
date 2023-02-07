import reportRuleService from '@/api/report/reportSetting/reportRuleService.js';
import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import vcrontab from "vcrontab";
import VueGridLayout from 'vue-grid-layout';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'

export default {
  name: 'reportRuleEdit',
  components: {
    vcrontab,
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    BarChart,
    LineChart,
    PieChart,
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
          { validator: checkReportType, trigger: 'change' }
        ]
      },
      cronPopover: false,
      activeNames: ['1', '2', '3'],
      dialogReportTemplateVisible: false,
      reportTemplateName: '',
      reportTemplateTableData: [],
      reportTemplateTotalCount: 0,
      // 默认显示第几页
      reportTemplateCurrentPage: 1,
      // 个数选择器（可修改）
      reportTemplatePageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      reportTemplatePageSize: 10,
      selectedTemplate: null,
      dialogPreviewVisible: false,
      colNum: 30,
      rowHeight: 30,
      colWidth: 0,
      scaleRatio: 1,
      layout: [],
      maxEx: 0,
      maxEy: 0,
      minEy: 0,
      elements: []
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  computed: {
    enableSwitch: {
      get() {
        return this.form.enable == 1
      },
      set(v) {
        this.form.enable = v? 1: 0
      }
    },
    outerExportType: { // 解决el-checkout-group v-model值不能点引用的问题
      get() {
        return !this.form.reportType? []: this.form.reportType.split(',')
      },
      set(v) {
        this.form.reportType = v.join(',')
      }
    }
  },
  methods: {
    changeCron(val){
      this.form.cron = val
    },
    getData() {
      reportRuleService.queryReportRuleById(this.id).then(res => {
        this.form = res.data? res.data: {}
        this.getReportTemplateList()
      })
    },
    getReportTemplateList() {
      reportTemplateService.queryReportTemplateList({pageNum: this.reportTemplateCurrentPage, pageSize: this.reportTemplatePageSize}).then(res => {
        this.reportTemplateTableData = res.data.rows
        this.reportTemplateTotalCount = res.data.total
        for(let v of this.reportTemplateTableData.values()) {
          if(v.id == this.form.reportTemplateId) {
            this.selectedTemplate = v
            this.reportTemplateName = this.selectedTemplate.name
            break
          }
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    reportRuleAdd() {
      this.$toPage({
        name: 'reportRuleAdd'
      });
    },
    previewReportTemplate(id) {
      this.layout = []
      reportTemplateService.previewReportTemplate(this.form.reportTemplateId).then(res => {
        this.dialogPreviewVisible = true
        this.$nextTick(() => {
          let minEx = 0
          this.elements = res.data.elements
          this.elements.forEach((item, index) => {
            if(index === 0) {
              this.minEy = item.y + item.height
              minEx = item.x + item.width
            }
            if(this.maxEy < (item.y + item.height)) {
              this.maxEy = item.y + item.height
            }
            if(this.minEy > (item.y + item.height)) {
              this.minEy = item.y + item.height
            }
            if(this.maxEx < (item.x + item.width)) {
              this.maxEx = item.x + item.width
            }
            if(minEx > (item.x + item.width)) {
              minEx = item.x + item.width
            }
            if(item.type == 'table') {
              const propLabel = []
              item.columnList.forEach(col => {
                propLabel.push({
                  prop: col.expression,
                  label: col.text
                })
              })
              item.propLabel = propLabel
            }
          })
          const originalColWidth = this.maxEx / this.colNum
          const originalRowHeight = Math.floor(this.minEy / 10)
          this.elements.forEach((item, index) => {
            let x = Math.floor(item.x / originalColWidth)
            let y = Math.floor(item.y / originalRowHeight)
            let w = Math.floor(item.width / originalColWidth) <=0 ? 1: Math.floor(item.width / originalColWidth)
            let h = Math.floor(item.height / originalRowHeight) <=0 ? 1: Math.floor(item.height / originalRowHeight)
            this.layout.push({
              x,
              y,
              w,
              h,
              i: index
            })
          })
          const containerWidth = document.querySelector('.echarts-container').offsetWidth
          this.scaleRatio = containerWidth / this.maxEx // 栅格容器宽度以图表最右侧的坐标为基准，等比缩放
          const containerHeight = this.maxEy * this.scaleRatio // 横向缩放，纵向也要跟着缩放
          document.querySelector('.echarts-container').style.height = containerHeight + 'px'
          this.colWidth = containerWidth / this.colNum
          this.rowHeight = Math.floor(this.minEy * this.scaleRatio / 10)
        })
      })
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          reportRuleService.editReportRule(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'reportRule'}, true)
                }
              });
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
        this.$refs.reportTemplateTable.setCurrentRow(this.selectedTemplate);
      })
    },
    getRowKeys(row){
      return row["id"]
    },
    headerrowClass({ rowIndex}) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
    // 分页
    // 每页显示的条数
    handleSizeChange(val) {
      // 改变每页显示的条数
      this.reportTemplatePageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.reportTemplateCurrentPage = 1;
      this.getReportTemplateList()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.reportTemplateCurrentPage = val;
      this.getReportTemplateList()
    },
    rowClick(row,column) {
      this.selectedTemplate = row
    },
    confirmAccount() {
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
      this.$refs.reportTemplateTable.setCurrentRow()
    },
  },
};