import reportItemsService from '@/api/report/reportItems/reportItemsService.js';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'
import {debounce} from "lodash";

function adjustColumnWidth(table) {
  const colgroup = table.querySelector("colgroup");
  const colDefs = [...colgroup.querySelectorAll("col[name^='el-table']")];
  const colWidth = {}
  colDefs.forEach((col) => {
    const clsName = col.getAttribute("name");
    const cells = [
      ...table.querySelectorAll(`td.${clsName}`),
      ...table.querySelectorAll(`th.${clsName}`),
    ];
    // 忽略加了"leave-alone"类的列
    if (cells[0]?.classList?.contains?.("leave-alone")) {
      return;
    }
    const widthList = cells.map((el) => {
      return el.querySelector(".cell>span")?.offsetWidth || 0;
    });
    const max = Math.max(...widthList);
    colWidth[clsName] = max
  });
  const minCol = Math.min(...Object.values(colWidth))
  const maxCol = Math.max(...Object.values(colWidth))
  if(maxCol / minCol > 10) { // 最大宽度列比最小宽度列大10倍以上，就限制最大宽度比例
    const zoomCale = maxCol / minCol / 10
    for(const [clsName, clsWidth] of Object.entries(colWidth)) {
      colWidth[clsName] = minCol + (clsWidth - minCol) / zoomCale
    }
  }
  const tableWidth =  table.offsetWidth
  const wholeMax = Object.values(colWidth).reduce((total, val) => {
    return total + val
  }, 0)
  for(let [clsName, max] of Object.entries(colWidth)) {
    let dis = max / wholeMax * tableWidth
    table.querySelectorAll(`col[name=${clsName}]`).forEach((el) => {
      el.setAttribute("width", dis);
    });
  }
}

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
        const {path} = this.$route;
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
  beforeDestroy() {
    window.removeEventListener('resize', this.resize)
  },
  directives: {
    fitColWidth: {
      inserted(el) {
        setTimeout(() => {
          adjustColumnWidth(el);
        }, 100);
      },
      update(el) {
        setTimeout(() => {
          adjustColumnWidth(el);
        }, 100);
      },
    }
  },
  methods: {
    init() {
      this.getData()
      window.addEventListener('resize', this.resize)
    },
    extractExpress(reg, regExpression, dataSource) {
      if (reg.test(regExpression)) {
        regExpression = regExpression.replace(/\+/g, "").replace(/"/g, "").replace(/\\/g, "").replace(/\n/g, "<br/>")
        let ret = null
        reg.lastIndex = 0
        while (ret = reg.exec(regExpression)) {
          const willReplaceStr = ret[0]
          const replacedExpression = ret[1]
          if (Reflect.has(dataSource, replacedExpression)) {
            regExpression = regExpression.replaceAll(willReplaceStr, dataSource[replacedExpression])
          } else {
            regExpression = regExpression.replaceAll(willReplaceStr, '')
          }
          reg.lastIndex = 0
        }
        return regExpression
      } else {
        regExpression = regExpression.replace('"', "").replace('"', "")
      }
      return regExpression
    },
    findTargetString(reg, regExpression) {
      const dataName = reg.exec(regExpression)[1]
      reg.lastIndex = 0
      return dataName
    },
    getData() {
      reportItemsService.queryReportItemsById(this.id).then(res => {
        if (res.status == 200) {
          this.reportType = !res.data.reportType ? [] : res.data.reportType.split(',')
          this.reportName = res.data.reportName
          this.ifShowDownloadBtn = true;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.layout = []
      reportItemsService.previewRecord(this.id).then(res => {
        if (res.status == 200) {
          if (!res.data) {
            return
          }
          let retJson = JSON.parse(res.data)
          this.elements = retJson.elements
          if (!this.elements || this.elements.length == 0) {
            return
          }
          this.dataList = retJson.dataList
          this.page = retJson.page
          this.subDatasets = retJson.subDatasets
          const pReg = /\$P{([a-zA-Z_0-9\.]+)}/g
          const fReg = /\$F{([a-zA-Z_0-9\.]+)}/g
          this.pageHeight = {}
          this.elements.forEach(item => {
            if (!this.pageHeight[item.index]) {
              this.pageHeight[item.index] = item.y + item.height
            } else if (this.pageHeight[item.index] < item.y + item.height) {
              this.pageHeight[item.index] = item.y + item.height
            }
          })
          let sum = 20
          for (let i = 0; i < Object.keys(this.pageHeight).length - 1; i++) { // 最后一屏不需要加间隔
            this.pageHeight[i] += i > 0 ? this.pageHeight[i - 1] + sum: sum
            sum += 20
          }
          this.elements.forEach((item, index) => {
            if (item.type == 'text') {
              let text = ''
              if (typeof item.data !== 'undefined') {
                text = item.data
              } else {
                let textFieldExpression = item.textFieldExpression
                text = this.extractExpress(pReg, textFieldExpression, this.dataList)
              }
              item.dataSource = text
            } else {
              const dataName = this.findTargetString(pReg, item.dataSourceExpression)
              let seriesData = this.dataList[dataName]
              if (seriesData == null) {
                if (item.type == 'table') {
                  item.dataSource = null
                  const propLabel = []
                  item.columnList.forEach(col => {
                    const colName = this.findTargetString(fReg, col.expression)
                    propLabel.push({
                      name: colName,
                      label: col.text,
                      sortable: false
                    })
                  })
                  
                  let tableConfig = {
                    selectMode: 'null',
                    columns: propLabel,
                    tableHeight: undefined,
                  }
                  item.tableConfig = tableConfig
                }
                return
              }
              if (item.type == 'pieChart') {
                const series = []
                let title = item.titleExpression ? this.extractExpress(pReg, item.titleExpression, this.dataList) : ''
                seriesData.forEach(data => {
                  let label = this.extractExpress(fReg, item.labelExpression, data)
                  series.push({
                    label: {
                      labelName: label,
                      formatter: () => {
                        return label
                      }
                    },
                    name: this.extractExpress(fReg, item.keyExpression, data),
                    value: this.extractExpress(fReg, item.valueExpression, data)
                  })
                })
                item.dataSource = {
                  tooltip: {
                    formatter: params => {
                      if (params == null) {
                        return ''
                      }
                      return params.marker + params.name + ':' + params.data.label.labelName + '(' + params.percent + '%)'
                    }
                  },
                  title: {
                    text: title,
                    show: !!title,
                    left: 'center',
                    textStyle: {
                      color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                      fontSize: 14,
                    },
                  },
                  series: series
                }
              } else if (item.type == 'barChart') {
                const series = []
                let xAxis = []
                let title = item.titleExpression ? this.extractExpress(pReg, item.titleExpression, this.dataList) : ''
                const obj = {}
                const seriesObj = {}
                for (let i = seriesData.length - 1; i >= 0; i--) {
                  const data = seriesData[i]
                  const dataValue = this.extractExpress(fReg, item.valueExpression, data)
                  const seriesName = this.extractExpress(fReg, item.seriesExpression, data)
                  const xAxisValue = this.extractExpress(fReg, item.categoryExpression, data)
                  if (!seriesObj[seriesName]) {
                    seriesObj[seriesName] = {}
                  }
                  if (!obj[seriesName]) {
                    obj[seriesName] = []
                  }
                  if (!seriesObj[seriesName][xAxisValue]) { // 过滤横坐标重复的数据
                    seriesObj[seriesName][xAxisValue] = 1
                    obj[seriesName].unshift([xAxisValue, dataValue])
                  }

                  if (!xAxis.includes(xAxisValue)) {
                    xAxis.unshift(xAxisValue)
                  }
                }
                for (let key in obj) {
                  series.push({
                    name: key,
                    type: 'bar',
                    data: obj[key]
                  })
                }
                let xAxisType = 'category'
                if (this.subDatasets != null && this.subDatasets.length > 0) {
                  const subDataset = this.subDatasets.find(sd => sd.name == item.subDataset)
                  if (subDataset && subDataset.fields && subDataset.fields.length > 0) {
                    const fieldName = this.findTargetString(fReg, item.categoryExpression)
                    const field = subDataset.fields.find(f => f.name == fieldName)
                    if (field) {
                      xAxisType = field.type == 'java.util.Date' ? 'time' : 'category'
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
                      color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                      fontSize: 14,
                    },
                  },
                  series: series
                }
              } else if (item.type == 'lineChart') {
                const series = []
                let xAxis = []
                let title = item.titleExpression ? this.extractExpress(pReg, item.titleExpression, this.dataList) : ''
                const obj = {}
                const seriesObj = {}
                for (let i = seriesData.length - 1; i >= 0; i--) {
                  const data = seriesData[i]
                  const dataValue = this.extractExpress(fReg, item.valueExpression, data)
                  const seriesName = this.extractExpress(fReg, item.seriesExpression, data)
                  const xAxisValue = this.extractExpress(fReg, item.categoryExpression, data)
                  if (!seriesObj[seriesName]) {
                    seriesObj[seriesName] = {}
                  }
                  if (!obj[seriesName]) {
                    obj[seriesName] = []
                  }
                  if (!seriesObj[seriesName][xAxisValue]) {
                    seriesObj[seriesName][xAxisValue] = 1
                    obj[seriesName].unshift([xAxisValue, dataValue != null && dataValue !== ''? dataValue: null])
                  }

                  if (!xAxis.includes(xAxisValue)) {
                    xAxis.unshift(xAxisValue)
                  }
                }
                for (let key in obj) {
                  series.push({
                    name: key,
                    type: 'line',
                    symbolSize: (params, data) => {
                      if(params[1] != null && params[1] !== '') {
                        const dataIndex = data.dataIndex
                        if(dataIndex == 0) { //第一个点
                          if(dataIndex + 1 < obj[key].length) {
                            if(obj[key][dataIndex + 1][1]  == null || obj[key][dataIndex + 1][1]  === '') {
                              return 5
                            }
                            return 0
                          } else { // 只有一个点
                            return 5
                          }
                        } else if(dataIndex == obj[key].length - 1) { // 最后一个点
                          if(dataIndex - 1 >= 0) {
                            if(obj[key][dataIndex - 1][1]  == null || obj[key][dataIndex - 1][1]  === '') {
                              return 5
                            }
                            return 0
                          } else { // 只有一个点
                            return 0
                          }
                        } else {
                          if((obj[key][dataIndex - 1][1]  != null && obj[key][dataIndex - 1][1]  !== '') || (obj[key][dataIndex + 1][1]  != null && obj[key][dataIndex + 1][1]  !== '')) {
                            return 0
                          } else {
                            return 5
                          }
                        }
                      }
                      return 0
                    },
                    data: obj[key]
                  })
                }
                let xAxisType = 'category'
                if (this.subDatasets != null && this.subDatasets.length > 0) {
                  const subDataset = this.subDatasets.find(sd => sd.name == item.subDataset)
                  if (subDataset && subDataset.fields && subDataset.fields.length > 0) {
                    const fieldName = this.findTargetString(fReg, item.categoryExpression)
                    const field = subDataset.fields.find(f => f.name == fieldName)
                    if (field) {
                      xAxisType = field.type == 'java.util.Date' ? 'time' : 'category'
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
                      color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                      fontSize: 14,
                    },
                  },
                  series: series
                }
              } else if (item.type == 'table') {
                item.dataSource = seriesData
                const propLabel = []
                item.columnList.forEach(col => {
                  const colName = this.findTargetString(fReg, col.expression)
                  propLabel.push({
                    name: colName,
                    label: col.text,
                    sortable: false
                  })
                })
                let tableConfig = {
                  selectMode: 'null',
                  columns: propLabel,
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
            if (item.index > 0) {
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
            if (item.type == 'table' && item.tableConfig) {
              item.tableConfig.tableHeight = h
            }
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "reportItems",
        },
        close: true,
      });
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
      if (this.$route.name !== 'reportItemsDetail') {
        return
      }
      if (document.querySelector('.echarts-container')) {
        const containerWidth = document.querySelector('.echarts-container').offsetWidth
        this.scaleRatio = containerWidth / this.page.width
        // const containerHeight = this.page.height * this.scaleRatio
        // document.querySelector('.echarts-container').style.height = containerHeight + 'px'
        this.layout = []
        this.elements.forEach((item, index) => {
          let y = item.y
          if (item.index > 0) {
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
          if (item.type == 'table') {
            item.tableConfig.tableHeight = h
          }
        })
      }
    }
  },
};
