import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import Editor from 'vue2-ace-editor'
import VueGridLayout from 'vue-grid-layout';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'

export default {
  name: 'reportTemplateDetail',
  components: {
    Editor,
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    BarChart,
    LineChart,
    PieChart,
  },
  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        file: "",
        description: "",
        file: "",
        flag: "",
        id: 0,
        name: "",
        source: "",
        updatedBy: "",
        updatedTime: "",
        version: ""
      },
      rules: {
        name: [
          { required: true, message: '请输入模板名称', trigger: 'blur' }
        ],
        file: [
          { required: true, message: '请输入模板内容', trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2'],
      editorOption: {
        enableBasicAutocompletion: true,
        enableSnippets: true,
        enableLiveAutocompletion: true,
        tabSize:6,
        fontSize:14,
        showPrintMargin:false,
        readOnly: true
      },
      dialogPreviewVisible: false,
      colNum: 30,
      rowHeight: 30,
      colWidth: 0,
      scaleRatio: 1,
      layout: [],
      maxEx: 0,
      maxEy: 0,
      minEy: 0,
      elements: [],
      testTableConfig: {
        selectMode: 'null',
        columns:[
        ],
        stripe: false
      },
    }
  },
  created() {
    this.init()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },
  
  methods: {
    init() {
      this.id = this.$route.params.id
      this.getData()
      window.addEventListener('resize', () => {
        if(document.querySelector('.echarts-container')) {
          const containerWidth = document.querySelector('.echarts-container').offsetWidth
          this.scaleRatio = containerWidth / this.maxEx // 栅格容器宽度以图表最右侧的坐标为基准，等比缩放
          const containerHeight = this.maxEy * this.scaleRatio // 横向缩放，纵向也要跟着缩放
          document.querySelector('.echarts-container').style.height = containerHeight + 'px'
          this.colWidth = containerWidth / this.colNum
          this.rowHeight = Math.floor(this.minEy * this.scaleRatio / 10)
        }
      })
    },
    editorInit: function () {
      require('brace/ext/language_tools') //language extension prerequsite...               
      require('brace/mode/xml')           
      require('brace/theme/chrome')
      require('brace/snippets/xml') //snippet
    },
    getData() {
      reportTemplateService.queryReportTemplateById(this.id).then(res => {
        if(res.status == 200) {
          this.form = res.data? res.data: {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'reportTemplateEdit',
        params: {
          id: this.id
        }
      }, true)
    },
    reportTemplateAdd() {
      this.$toPage({
        name: 'reportTemplateAdd'
      });
    },
    headerrowClass({ rowIndex, columnIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
    previewReportTemplate(id) {
      this.layout = []
      reportTemplateService.previewReportTemplate(this.id).then(res => {
        if(res.status == 200) {
          this.dialogPreviewVisible = true
          this.$nextTick(() => {
            let minEx = 0
            let retJson = JSON.parse(res.data)
            this.elements = retJson.elements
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
                const reg=/\$F{(\w+)}/
                item.columnList.forEach(col => {
                  const rets=reg.exec(col.expression)
                  const prop = rets[1]
                  propLabel.push({
                    name: prop,
                    label: col.text
                  })
                })
                this.testTableConfig.columns = propLabel
                item.tableConfig = this.testTableConfig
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
        } else {
          this.$message.error(res.message);
        }
      })
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          reportTemplateService.editReportTemplate(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'reportTemplate'}, true)
                }
              });
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};