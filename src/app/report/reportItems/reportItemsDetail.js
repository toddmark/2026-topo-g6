
import reportItemsService from '@/api/report/reportItems/reportItemsService.js';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'
import domtoimage from 'dom-to-image';
import { debounce } from "lodash";

export default {
  name: 'reportItemsDetail',
  components: {
    BarChart,
    LineChart,
    PieChart,
  },
  data() {
    return {
      id: null,
      reportName: "",
      dialogDownloadVisible: false,
      scaleRatio: 1,
      layout: [],
      page: null,
      elements: [],
      dataList: {},
      subDatasets: [],
      dataUrl: '',
      reportType: [],
      pageHeight: {},
      ifShowDownloadBtn: false,
    }
  },
  watch: {
    "reportName": {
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
  },
  mounted() {
    this.id = this.$route.params.id
    this.init()
  },
  methods: {
    init() {
      this.getData()
      window.addEventListener('resize', this.resize)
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
          willReplaceStr: willReplaceStr,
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
          this.reportName = res.data.reportName
          this.ifShowDownloadBtn = true;
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.layout = []
      reportItemsService.previewRecord(this.id).then(res => {
        if(res.status == 200){
          if(!res.data) {
            return
          }
          let retJson = JSON.parse(res.data)
          this.elements = retJson.elements
          if(!this.elements || this.elements.length == 0) {
            return
          }
          this.dataList = retJson.dataList
          this.page = retJson.page
          this.subDatasets = retJson.subDatasets
          const pReg = /\$P{([a-zA-Z_0-9\.]+)}/
          const fReg = /\$F{([a-zA-Z_0-9\.]+)}/
          this.pageHeight = {}
          this.elements.forEach(item => {
            if(!this.pageHeight[item.index]) {
              this.pageHeight[item.index] = item.y + item.height
            } else if(this.pageHeight[item.index] < item.y + item.height) {
              this.pageHeight[item.index] = item.y + item.height
            }
          })
          let sum = 20
          for(let i = 0; i < Object.keys(this.pageHeight).length; i++) {
            this.pageHeight[i] += sum
            sum += 20
          }
          console.log('fater this.pageHeight:', JSON.parse(JSON.stringify(this.pageHeight)));
          this.elements.forEach((item, index) => {
            if(item.type == 'text') {
              let text = ''
              if(typeof item.data !== 'undefined') {
                text = item.data
              } else {
                let textFieldExpression = item.textFieldExpression
                const express = this.extractExpress(pReg, textFieldExpression)
                if(express.isExp) {
                  if(Object.hasOwn(this.dataList, express.express)) {
                    text = textFieldExpression.replace(express.willReplaceStr, this.dataList[express.express]).replace('\+', "").replace('"', "").replace('"', "")
                  } else {
                    text = textFieldExpression.replace(express.willReplaceStr, '').replace('\+', "").replace('"', "").replace('"', "")
                  }
                } else {
                  text = express.finalStr
                }
              }
              item.dataSource = text
            } else {
              let dataSourceExpression = item.dataSourceExpression
              const express = this.extractExpress(pReg, dataSourceExpression)
              let seriesData = this.dataList[express.express]
              if(seriesData == null) {
                return
              }
              if(item.type == 'pieChart') {
                const series = []
                const keyExpression = this.extractExpress(fReg, item.keyExpression)
                const labelExpression = this.extractExpress(fReg, item.labelExpression)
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
                  let label = ''
                  if(labelExpression) {
                    if(labelExpression.isExp) {
                      const willReplaceStr = fReg.exec(item.labelExpression)[0]
                      label = item.labelExpression.replace(willReplaceStr, data[labelExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                    } else {
                      label = labelExpression.finalStr
                    }
                  }
                  series.push({
                    label: {
                      labelName: label,
                      formatter: () => {
                        return label
                      }
                    },
                    name: data[keyExpression.express],
                    value: data[valueExpression.express]
                  })
                })
                item.dataSource = {
                  tooltip: {
                    formatter: params => {
                      if(params == null) {
                        return ''
                      }
                      return params.marker + params.name + ':' + params.data.label.labelName  + '(' +params.percent + '%)'
                    }
                  },
                  title: {
                    text: title,
                    show: !!title,
                    left: 'center',
                    textStyle: {
                      color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      fontSize: 14,
                    },
                  },
                  series: series
                }
              } else if(item.type == 'barChart') {
                const series = []
                let xAxis = []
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
                const seriesObj = {}
                for(let i = seriesData.length -1; i >= 0; i--) {
                  const data = seriesData[i]
                  if(seriesExpression.isExp) {
                    const willReplaceStr = fReg.exec(item.seriesExpression)[0]
                    const seriesName = item.seriesExpression.replace(willReplaceStr, data[seriesExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                    if(!seriesObj[seriesName]) {
                      seriesObj[seriesName] = {}
                    }
                    if(!obj[seriesName]) {
                      obj[seriesName] = []
                    }
                    if(!seriesObj[seriesName][data[categoryExpression.express]]) { // 过滤横坐标重复的数据
                      seriesObj[seriesName][data[categoryExpression.express]] = 1
                      obj[seriesName].unshift([data[categoryExpression.express], data[valueExpression.express]])
                    }
                  } else {
                    const seriesName = data[seriesExpression.finalStr]
                    if(!seriesObj[seriesName]) {
                      obj[seriesName] = {}
                    }
                    if(!obj[seriesName]) {
                      obj[seriesName] = []
                    }
                    if(!seriesObj[seriesName][data[categoryExpression.express]]) {
                      seriesObj[seriesName][data[categoryExpression.express]] = 1
                      obj[seriesName].unshift([data[categoryExpression.express], data[valueExpression.express]])
                    }
                  }
                  
                  if(!xAxis.includes(data[categoryExpression.express])) {
                    xAxis.unshift(data[categoryExpression.express])
                  }
                }
                for(let key in obj) {
                  series.push({
                    name: key,
                    type: 'bar',
                    data: obj[key]
                  })
                }
                let xAxisType = 'category'
                if(this.subDatasets != null && this.subDatasets.length > 0) {
                  const subDataset = this.subDatasets.find(sd => sd.name == item.subDataset)
                  if(subDataset && subDataset.fields && subDataset.fields.length > 0) {
                    const field = subDataset.fields.find(f => f.name == categoryExpression.finalStr)
                    if(field) {
                      xAxisType = field.type == 'java.util.Date'? 'time': 'category'
                    }
                  }
                }
                item.dataSource = {
                  xAxis: {
                    type: xAxisType,
                    data: xAxis
                  },
                  title: {
                    text: title,
                    show: !!title,
                    left: 'center',
                    textStyle: {
                      color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      fontSize: 14,
                    },
                  },
                  series: series
                }
              } else if(item.type == 'lineChart') {
                const series = []
                let xAxis = []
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
                const seriesObj = {}
                for(let i = seriesData.length -1; i >= 0; i--) {
                  const data = seriesData[i]
                  if(seriesExpression.isExp) {
                    const willReplaceStr = fReg.exec(item.seriesExpression)[0]
                    const seriesName = item.seriesExpression.replace(willReplaceStr, data[seriesExpression.express]).replace('\+', "").replace('"', "").replace('"', "")
                    if(!seriesObj[seriesName]) {
                      seriesObj[seriesName] = {}
                    }
                    if(!obj[seriesName]) {
                      obj[seriesName] = []
                    }
                    if(!seriesObj[seriesName][data[categoryExpression.express]]) {
                      seriesObj[seriesName][data[categoryExpression.express]] = 1
                      obj[seriesName].unshift([data[categoryExpression.express], data[valueExpression.express]])
                    }
                  } else {
                    const seriesName = data[seriesExpression.finalStr]
                    if(!seriesObj[seriesName]) {
                      seriesObj[seriesName] = {}
                    }
                    if(!obj[seriesName]) {
                      obj[seriesName] = []
                    }
                    if(!seriesObj[seriesName][data[categoryExpression.express]]) {
                      seriesObj[seriesName][data[categoryExpression.express]] = 1
                      obj[seriesName].unshift([data[categoryExpression.express], data[valueExpression.express]])
                    }
                  }
                  if(!xAxis.includes(data[categoryExpression.express])) {
                    xAxis.unshift(data[categoryExpression.express])
                  }
                }
                const dataLen = Object.keys(obj).length
                for(let key in obj) {
                  series.push({
                    name: key,
                    type: 'line',
                    symbolSize: dataLen == 1? 5: 0,
                    data: obj[key]
                  })
                }
                let xAxisType = 'category'
                if(this.subDatasets != null && this.subDatasets.length > 0) {
                  const subDataset = this.subDatasets.find(sd => sd.name == item.subDataset)
                  if(subDataset && subDataset.fields && subDataset.fields.length > 0) {
                    const field = subDataset.fields.find(f => f.name == categoryExpression.finalStr)
                    if(field) {
                      xAxisType = field.type == 'java.util.Date'? 'time': 'category'
                    }
                  }
                }
                item.dataSource = {
                  xAxis: {
                    type: xAxisType,
                    data: xAxis
                  },
                  title: {
                    text: title,
                    show: !!title,
                    left: 'center',
                    top: 0,
                    textStyle: {
                      color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      fontSize: 14,
                    },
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
                    label: col.text,
                    sortable: false
                  })
                })
                let tableConfig = {
                  selectMode: 'null',
                  columns:propLabel,
                  tableHeight: undefined,
                }
                item.tableConfig = tableConfig
              }
            }
          })
          const containerWidth = document.querySelector('.echarts-container').offsetWidth
          this.scaleRatio = containerWidth / this.page.width
          this.elements.forEach((item, index) => {
            let y = item.y
            if(item.index > 0) {
              y = item.y + this.pageHeight[item.index - 1]
            } 
            let x = item.x * this.scaleRatio
            let w = item.width * this.scaleRatio 
            let h = item.height
            this.layout.push({
              x,
              y,
              w,
              h,
              i: index
            })
            if(item.type == 'table') {
              item.tableConfig.height = h
            }
          })
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'reportItems'
      }, true)
    },
    getImg(img, item) {
      item.imgUrl = img
    },
    download(type) {
      reportItemsService.downloadRecord(this.id, type)
    },
    downloadFile(fileName, content) {
      const html = `<!DOCTYPE html>
        <html lang="en">
          <img  src="${this.dataUrl}">
        </html>
      `
      let aLink = document.createElement('a');
      let url = window.URL.createObjectURL(
        new Blob([html])
      );
      aLink.href = url
      aLink.download = fileName
      aLink.click()
      aLink.remove();
    },
    resize() {
      if(this.$route.name !== 'reportItemsDetail') {
        return
      }
      if(document.querySelector('.echarts-container')) {
        const containerWidth = document.querySelector('.echarts-container').offsetWidth
        this.scaleRatio = containerWidth / this.page.width
        // const containerHeight = this.page.height * this.scaleRatio
        // document.querySelector('.echarts-container').style.height = containerHeight + 'px'
        this.layout = []
        this.elements.forEach((item, index) => {
          let y = item.y
          if(item.index > 0) {
            y = item.y + this.pageHeight[item.index - 1]
          } 
          let x = item.x * this.scaleRatio
          let w = item.width * this.scaleRatio 
          let h = item.height
          this.layout.push({
            x,
            y,
            w,
            h,
            i: index
          })
          if(item.type == 'table') {
            item.tableConfig.tableHeight = h
          }
        })
      }
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  }
};