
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
      dataList: {},
      dataUrl: '',
      reportType: [],
      testTableConfig: {
        selectMode: 'null',
        columns:[
        ],
        stripe: false
      },
    }
  },
  created() {
  },
  mounted() {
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
    extractExpress(reg, regExpression) {
      let newExpression = {}
      if(reg.test(regExpression)) {
        const willReplaceStr = reg.exec(regExpression)[0]
        const replacedExpression = reg.exec(regExpression)[1]
        let finalStr = regExpression.replace(willReplaceStr, replacedExpression).replace('\+', "").replace('"', "").replace('"', "");
        newExpression = {
          isExp: true,
          express: replacedExpression,
          finalStr
        }

      } else {
        let finalStr = regExpression.replace('"', "").replace('"', "")
        newExpression = {
          isExp: false,
          finalStr
        }
      }
      return newExpression
    },
    getData() {
      reportItemsService.queryReportItemsById(this.id).then(res => {
        if(res.status == 200){
          this.reportType = !res.data.reportType? []: res.data.reportType.split(',')
        }else{
          this.$message.error(res.message);
        }
      })
      this.layout = []
      return reportItemsService.previewRecord(this.id).then(res => {
        if(res.status == 200){
          let minEx = 0
          let retJson = JSON.parse(res.data)
          console.log('retJson:', retJson);
          this.elements = retJson.elements
          this.dataList = retJson.dataList
          const pReg = /\$P{([a-zA-Z_0-9\.]+)}/
          const fReg = /\$F{([a-zA-Z_0-9\.]+)}/
          this.elements.forEach((item, index) => {
            if(item.type == 'text') {
              let textFieldExpression = item.textFieldExpression
              const express = this.extractExpress(pReg, textFieldExpression)
              let text = ''
              if(express.isExp) {
                text = this.dataList[express.express]
              } else {
                text = express.finalStr
              }
              item.dataSource = text
            } else {
              let dataSourceExpression = item.dataSourceExpression
              const express = this.extractExpress(pReg, dataSourceExpression)
              let seriesData = this.dataList[express.express]
              if(item.type == 'pieChart') {
                const series = []
                const keyExpression = this.extractExpress(fReg, item.keyExpression)
                const valueExpression = this.extractExpress(fReg, item.valueExpression)
                const titleExpression = item.titleExpression? this.extractExpress(pReg, item.titleExpression): null
                let title = ''
                if(titleExpression) {
                  if(titleExpression.isExp) {
                    const willReplaceStr = pReg.exec(item.titleExpression)[0]
                    title = item.titleExpression.replace(willReplaceStr, this.dataList[titleExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                  } else {
                    title = titleExpression.finalStr
                  }
                }
                seriesData.forEach(data => {
                  series.push({
                    name: data[keyExpression.express],
                    value: data[valueExpression.express]
                  })
                })
                item.dataSource = {
                  title: {
                    text: title,
                    show: !!title
                  },
                  series: series
                }
              } else if(item.type == 'barChart') {
                const series = []
                const xAxis = []
                const seriesExpression = this.extractExpress(fReg, item.seriesExpression)
                const categoryExpression = this.extractExpress(fReg, item.categoryExpression)
                const valueExpression = this.extractExpress(fReg, item.valueExpression)
                const titleExpression = item.titleExpression? this.extractExpress(pReg, item.titleExpression): null
                let title = ''
                if(titleExpression) {
                  if(titleExpression.isExp) {
                    const willReplaceStr = pReg.exec(item.titleExpression)[0]
                    title = item.titleExpression.replace(willReplaceStr, this.dataList[titleExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                  } else {
                    title = titleExpression.finalStr
                  }
                }
                const obj = {}
                seriesData.forEach(data => {
                  if(seriesExpression.isExp) {
                    const willReplaceStr = fReg.exec(item.seriesExpression)[0]
                    const key = item.seriesExpression.replace(willReplaceStr, data[seriesExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                    if(!obj[key]) {
                      obj[key] = []
                    }
                    obj[key].push(data[valueExpression.express])
                  } else {
                    if(!obj[seriesExpression.finalStr]) {
                      obj[seriesExpression.finalStr] = []
                    }
                    obj[seriesExpression.finalStr].push(data[valueExpression.express])
                  }
                  
                  if(!xAxis.includes(data[categoryExpression.express])) {
                    xAxis.push(data[categoryExpression.express])
                  }
                })
                for(let key in obj) {
                  series.push({
                    name: key,
                    type: 'bar',
                    data: obj[key]
                  })
                }
                item.dataSource = {
                  xAxis,
                  title: {
                    text: title,
                    show: !!title
                  },
                  series: series
                }
              } else if(item.type == 'lineChart') {
                const series = []
                const xAxis = []
                const seriesExpression = this.extractExpress(fReg, item.seriesExpression)
                const categoryExpression = this.extractExpress(fReg, item.categoryExpression)
                const valueExpression = this.extractExpress(fReg, item.valueExpression)
                const titleExpression = item.titleExpression? this.extractExpress(pReg, item.titleExpression): null
                let title = ''
                if(titleExpression) {
                  if(titleExpression.isExp) {
                    const willReplaceStr = pReg.exec(item.titleExpression)[0]
                    title = item.titleExpression.replace(willReplaceStr, this.dataList[titleExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                  } else {
                    title = titleExpression.finalStr
                  }
                }
                const obj = {}
                seriesData.forEach(data => {
                  if(seriesExpression.isExp) {
                    const willReplaceStr = fReg.exec(item.seriesExpression)[0]
                    const key = item.seriesExpression.replace(willReplaceStr, data[seriesExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                    if(!obj[key]) {
                      obj[key] = []
                    }
                    obj[key].push(data[valueExpression.express])
                  } else {
                    if(!obj[seriesExpression.finalStr]) {
                      obj[seriesExpression.finalStr] = []
                    }
                    obj[seriesExpression.finalStr].push(data[valueExpression.express])
                  }
                  // series.push({
                  //   name: data[seriesExpression],
                  //   value: data[valueExpression]
                  // })
                  if(!xAxis.includes(data[categoryExpression.express])) {
                    xAxis.push(data[categoryExpression.express])
                  }
                })
                for(let key in obj) {
                  series.push({
                    name: key,
                    type: 'line',
                    data: obj[key]
                  })
                }
                item.dataSource = {
                  xAxis,
                  title: {
                    text: title,
                    show: !!title
                  },
                  series: series
                }
              } else if(item.type == 'table') {    
                item.dataSource = seriesData
                const propLabel = []
                item.columnList.forEach(col => {
                  const prop = this.extractExpress(fReg, col.expression)
                  propLabel.push({
                    name: prop.express,
                    label: col.text
                  })
                })
                this.testTableConfig.columns = propLabel
                item.tableConfig = this.testTableConfig
              }
            }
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
        }else{
          this.$message.error(res.message);
        }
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
      } else {
        reportItemsService.downloadRecord(this.id, this.type)
      }
    },
    downloadFile(fileName, content) {
      var aLink = document.createElement('a');
      aLink.href = this.dataUrl
      aLink.download = fileName
      aLink.click()
      aLink.remove();
    },
  },
};