
import reportItemsService from '@/api/report/reportItems/reportItemsService.js';
import VueGridLayout from 'vue-grid-layout';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'
import domtoimage from 'dom-to-image';

export default {
  name: 'reportItemsDetail',
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    BarChart,
    LineChart,
    PieChart,
  },
  data() {
    return {
      id: null,
      type: null,
      immediate: null,
      dialogDownloadVisible: false,
      colNum: 30,
      rowHeight: 30,
      colWidth: 0,
      scaleRatio: 1,
      layout: [],
      maxEx: 0,
      maxEy: 0,
      minEy: 0,
      elements: [],
      dataUrl: '',
    }
  },
  created() {
    this.id = this.$route.params.id
    this.init()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },
  methods: {
    init() {
      this.getData()
      window.addEventListener('resize', () => {
        const containerWidth = document.querySelector('.echarts-container').offsetWidth
        this.scaleRatio = containerWidth / this.maxEx // 栅格容器宽度以图表最右侧的坐标为基准，等比缩放
        const containerHeight = this.maxEy * this.scaleRatio // 横向缩放，纵向也要跟着缩放
        document.querySelector('.echarts-container').style.height = containerHeight + 'px'
        this.colWidth = containerWidth / this.colNum
        this.rowHeight = Math.floor(this.minEy * this.scaleRatio / 10)

      })
    },
    getData() {
      this.layout = []
      return reportItemsService.previewRecord(this.id).then(res => {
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
    },
    goback() {
      this.$router.go(-1)
    },
    getImg(img, item) {
      item.imgUrl = img
    },
    downloadDialog() {
      this.dialogDownloadVisible = true
    },
    closeDownloadDialog() {
      this.dialogDownloadVisible = false
      this.type = null
    },
    download() {
      if(!this.type) {
        this.$message({
          message: '请先选择文件类型',
          type: 'warning'
        });
        return
      }
      if(this.type == 'HTML') {
        domtoimage.toPng(document.getElementById('echarts-container')).then(dataUrl => {
          this.dataUrl = dataUrl
          this.downloadFile('报表记录.png')
        }).catch(error => {
          console.error('生成失败', error);
        })
      }
    },
    downloadFile(fileName, content) {
      var aLink = document.createElement('a');
      aLink.href = this.dataUrl
      aLink.download = fileName
      aLink.click()
      aLink.remove();
    },
    headerrowClass({ rowIndex, columnIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
  },
};