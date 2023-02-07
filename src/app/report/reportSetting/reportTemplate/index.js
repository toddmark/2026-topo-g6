import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import VueGridLayout from 'vue-grid-layout';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'

export default {
  name: 'reportTemplate',
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    BarChart,
    LineChart,
    PieChart,
  },
  computed: {
  },
  data(){
    return {
      tableData: [],
      form: {
        pageNum: 1,
        pageSize: 10
      },
      // 默认显示第几页
      pageNum: 1,
      // 总条数，根据接口获取数据长度(注意：这里不能为空)
      totalCount: 1,
      // 个数选择器（可修改）
      pageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      multipleSelection: [],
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
    this.init();
  },
  activated() {
    this.getReportTemplateList()
  },
  methods: {
    init() {
      this.getReportTemplateList()
    },
    getReportTemplateList() {
      reportTemplateService.queryReportTemplateList(this.form).then(res => {
        this.tableData = res.data.rows
        this.totalCount = res.data.total
      })
    },
    addReportTemplate() {
      this.$toPage({
        name: 'reportTemplateAdd'
      });
    },
    importReportTemplate() {

    },
    exportReportTemplate(id) {

    },
    reportTemplatePreview(id) {
      this.layout = []
      reportTemplateService.previewReportTemplate(id).then(res => {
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
                  prop: prop,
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
    reportTemplateEdit(id) {
      this.$toPage({
        name: 'reportTemplateEdit',
        params: {
          id
        }
      })
    },
    reportTemplateDetail(id) {
      this.$toPage({
        name: 'reportTemplateDetail',
        params: {
          id
        }
      })
    },
    batchDelReportTemplate() {
      if(this.multipleSelection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      reportTemplateService.delReportTemplate(this.multipleSelection).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success',
            onClose: () => {
              this.form.pageNum = 1
              this.pageNum = 1
              this.getReportTemplateList()
            }
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    delReportTemplate(row) {
      if (row.dicType == '1') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      reportTemplateService.delReportTemplate([row.id]).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '删除成功',
            type: 'success',
            onClose: () => {
              this.form.pageNum = 1
              this.pageNum = 1
              this.getReportTemplateList()
            }
          });
        } else {
          this.$message({
            message: '删除失败:'+res.message,
            type: 'error'
          });
        }
      })
    },
    //设置表头的颜色
    headerrowClass({ rowIndex, columnIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
    // 分页
    // 每页显示的条数
    handleSizeChange(val) {
      // 改变每页显示的条数
      this.pageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.pageNum = 1;
      this.form.pageNum = this.pageNum
      this.form.pageSize = this.pageSize
      this.getReportTemplateList()
    },
    // 显示第几页
    handleCurrentChange(val) {
      // 改变默认的页数
      this.pageNum = val;
      this.form.pageNum = this.pageNum
      this.getReportTemplateList()
    },
    getRowKeys(row){
      return row["id"]
    },
    handleSelectionChange(val) {
      this.multipleSelection = val.map(item => item.id);
    },
  },
};