<template>
  <div class="realTimeChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <div class="loading" v-show="loading">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieOptions"/>
        </div>
        <div class="loading-text">加载中...</div>
      </div>
    </div>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import jsonData from "@/app/monitor/topology/g6Assets/loading.json";
import utils from '@/utils/utils.js'
import WidgetExecutor from '@/api/home/widget/widgetExecutor.js';

export default {
  name: 'realTimeChart',
  components: {},
  props: {
    data: {
      type: Object
    }
  },
  data() {
    return {
      myChart: null,
      chartData: [],
      options: null,
      lottieOptions: {
        jsonData,
      },
      loading: false,
      widgetExecutor: null
    }
  },
  watch: {},
  created() {
  },
  mounted() {
    this.init()
    window.addEventListener('resize', this.resize)
  },
  beforeDestroy() {
    this.widgetExecutor.disconnect()
    window.removeEventListener('resize', this.resize)
  },
  methods: {
    init() {
      this.widgetExecutor = new WidgetExecutor();
      this.widgetExecutor.connect({
        resourceId: this.data.resourceId,
        type: "snmp",
        onOpen: this.connected,
        onClose: this.disconnected,
        onMessage: this.onMsg,
      });
      this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
      this.loading = true
      // const config = {
      //   resourceClass: this.data.resourceClass,
      //   resourceId: this.data.resourceId,
      //   indicatorId: this.data.indicatorId,
      //   name: this.data.indicatorName,
      //   itemName: this.data.itemName,
      //   alias: this.data.alias,
      //   unit: this.data.unit,
      //   key: this.data.keyValue
      // }
      // this.chartData = [{
      //   config: JSON.stringify(config),
      //   data: [
      //     {
      //       time: this.data.lastTime,
      //       value: this.data.lastValue
      //     },
      //   ],
      //   label: this.data.alias,
      //   unit: this.data.unit,
      //   key: this.data.keyValue
      // }]
      // this.initChart()
    },
    connected() {
      this.widgetExecutor.send({
        indicatorParams: [{
          resourceClass: this.data.resourceClass,
          resourceId: this.data.resourceId,
          indicatorId: this.data.indicatorId,
          name: this.data.indicatorName,
          itemName: this.data.itemName,
          alias: this.data.alias,
          unit: this.data.unit,
          key: this.data.keyValue
        }]
      });
    },
    disconnected(e) {

    },
    onMsg(msg) {
      this.chartData = [msg]
      this.initChart()
      this.$nextTick(() => {
        this.loading = false
      })
    },
    initChart() {
      if (!this.chartData || this.chartData.length === 0) {
        return
      }
      let xAxisArr = []
      const yAxisOptions = []
      const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
      const legendData = []
      const seriesData = []

      const unitIndxObj = {}
      let unitIndx = 0
      this.chartData.forEach((item, index) => {
        if (item.unit === '%') {
          leftYAxisIndexs.push(index)
          if (unitIndxObj['%'] == null) {
            unitIndxObj['%'] = unitIndx
          }
        }
        legendData.push({
          name: JSON.parse(item.config).alias,
          // 强制设置图形为圆。
          icon: 'circle',
        })
        item.data && item.data.length > 0 && item.data.forEach(im => {
          xAxisArr.push(im.time)
        })
      })
      if (leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
        const unit = this.chartData[0].unit
        leftYAxisIndexs.push(0)
        if (unit == null || unit == '') {
          unitIndxObj['no-unit'] = 0
          if (unitIndxObj['no-unit'] == null) {
            unitIndxObj['no-unit'] = unitIndx
          }
        } else {
          unitIndxObj[unit] = 0
          if (unitIndxObj[unit] == null) {
            unitIndxObj[unit] = unitIndx
          }
        }

        for (let i = 1; i < this.chartData.length; i++) {
          if (unit == null || unit == '') {
            if (this.chartData[i].unit == null || this.chartData[i].unit == '') {
              leftYAxisIndexs.push(i)
              unitIndxObj['no-unit'] = i
            }
          } else {
            if (this.chartData[i].unit == unit) {
              leftYAxisIndexs.push(i)
              unitIndxObj[unit] = i
            }
          }
        }
      }
      unitIndx++
      xAxisArr = Array.from(new Set(xAxisArr))
      xAxisArr.sort()
      let max = 0
      for (let idx of leftYAxisIndexs) {
        this.chartData[idx].data.forEach(d => {
          if (max < d.value) {
            max = d.value
          }
        })
      }
      if(max == 0) {
        max = 1
      }
      yAxisOptions.push({
        type: 'value',
        // name: this.chartData[leftYAxisIndexs[0]].unit,
        // nameLocation: 'end',
        // nameTextStyle: {
        //   align: 'center',
        //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
        // },
        // nameGap: 15,
        interval: max / 5,
        splitNumber: 5,
        min: 0,
        max: max,
        position: 'left',
        axisLine: {
          show: true,
          "lineStyle": {
            "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
          }
        },
        splitLine: {
          lineStyle: {
            color: [
              this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            ]
          }
        },
        axisTick: {
          lineStyle: {
            color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
          }
        },
        axisLabel: {
          color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          // showMinLabel: true,
          // showMaxLabel: true,
          // hideOverlap: false,
          formatter: value => {
            if (parseFloat(value).toString() === "NaN") {
              return value
            }
            // let v = Math.floor(100 * parseFloat(value)) / 100
            // v = this.numUnitTransf(v)
            // return v
            if (this.chartData[leftYAxisIndexs[0]].unit != '%') {
              return this.__tFormatUnit(value, this.chartData[leftYAxisIndexs[0]].unit)
            } else { // %的不转换
              return parseInt(value * 100) / 100 + this.chartData[leftYAxisIndexs[0]].unit
            }
          }
        }
      })
      leftYAxisIndexs.forEach(i => {
        const lineData = this.chartData[i].data.map(item => ({
          value: [item.time, item.value, this.chartData[i].unit],
          label: {
            show: false
          },
        }))
        seriesData.push({
          type: 'line',
          name: JSON.parse(this.chartData[i].config).alias,
          symbolSize: (params, data) => {
            if(params[1] != null && params[1] !== '') {
              const dataIndex = data.dataIndex
              if(dataIndex == 0) { //第一个点
                if(dataIndex + 1 < lineData.length) {
                  if(lineData[dataIndex + 1].value[1]  == null || lineData[dataIndex + 1].value[1]  === '') {
                    return 5
                  }
                  return 0
                } else { // 只有一个点
                  return 5
                }
              } else if(dataIndex == lineData.length - 1) { // 最后一个点
                if(dataIndex - 1 >= 0) {
                  if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                    return 5
                  }
                  return 0
                } else { // 只有一个点
                  return 0
                }
              } else {
                if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                  return 0
                } else {
                  return 5
                }
              }
            }
            return 0
          },
          smooth: true,
          yAxisIndex: 0,
          itemStyle: {
            color: this.$$colors[i]
          },
          connectNulls: false,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: this.toColorRgba(this.$$colors[i], 0.3) // 0% 处的颜色
              }, {
                offset: 1, color: this.toColorRgba(this.$$colors[i], 0) // 100% 处的颜色
              }],
              global: false // 缺省为 false
            }
          },
          data: lineData
        })
      })
      if (this.chartData.length > leftYAxisIndexs.length) {
        let unitMaxObj = {}
        this.chartData.forEach((item, index) => {
          if (!leftYAxisIndexs.includes(index)) {
            if ((item.unit == null || item.unit == '')) {
              item.data.forEach(d => {
                if (unitMaxObj['no-unit'] == null) {
                  unitMaxObj['no-unit'] = d.value
                } else {
                  if (unitMaxObj['no-unit'] < d.value) {
                    unitMaxObj['no-unit'] = d.value
                  }
                }
              })
            } else {
              item.data.forEach(d => {
                if (unitMaxObj[item.unit] == null) {
                  unitMaxObj[item.unit] = d.value
                } else {
                  if (unitMaxObj[item.unit] < d.value) {
                    unitMaxObj[item.unit] = d.value
                  }
                }
              })
            }
          }
        })
        for(let [key, value] of Object.entries(unitMaxObj)) {
          if(value === 0) {
            unitMaxObj[key] = 1
          }
        }
        this.chartData.forEach((item, index) => {
          if (!leftYAxisIndexs.includes(index)) {
            if ((item.unit == null || item.unit == '')) {
              if (unitIndxObj['no-unit'] == null) {
                unitIndxObj['no-unit'] = unitIndx
                yAxisOptions.push({
                  type: 'value',
                  // name: item.unit,
                  // nameLocation: 'end',
                  // nameTextStyle: {
                  //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  // },
                  interval: unitMaxObj['no-unit'] / 5,
                  splitNumber: 5,
                  min: 0,
                  max: unitMaxObj['no-unit'],
                  position: 'right',
                  offset: 70 * (unitIndx - 1),
                  axisLine: {
                    show: true,
                    "lineStyle": {
                      "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                    }
                  },
                  splitLine: {
                    lineStyle: {
                      color: [
                        this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                      ]
                    }
                  },
                  axisTick: {
                    lineStyle: {
                      color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                    }
                  },
                  axisLabel: {
                    color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                    // showMinLabel: true,
                    // showMaxLabel: true,
                    // hideOverlap: false,
                    formatter: value => {
                      if (parseFloat(value).toString() === "NaN") {
                        return value
                      }
                      // let v = Math.floor(100 * parseFloat(value)) / 100
                      // v = this.numUnitTransf(v)
                      // return v
                      if (item.unit != '%') {
                        return this.__tFormatUnit(value, item.unit)
                      } else { // %的不转换
                        return parseInt(value * 100) / 100 + item.unit
                      }
                    }
                  }
                })
                unitIndx++
              }
            } else {
              if (unitIndxObj[item.unit] == null) {
                unitIndxObj[item.unit] = unitIndx
                yAxisOptions.push({
                  type: 'value',
                  // name: item.unit,
                  // nameLocation: 'end',
                  // nameTextStyle: {
                  //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  // },
                  interval: unitMaxObj[item.unit] / 5,
                  splitNumber: 5,
                  min: 0,
                  max: unitMaxObj[item.unit],
                  position: 'right',
                  offset: 70 * (unitIndx - 1),
                  axisLine: {
                    show: true,
                    "lineStyle": {
                      "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                    }
                  },
                  splitLine: {
                    lineStyle: {
                      color: [
                        this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                      ]
                    }
                  },
                  axisTick: {
                    lineStyle: {
                      color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                    }
                  },
                  axisLabel: {
                    color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                    // showMinLabel: true,
                    // showMaxLabel: true,
                    // hideOverlap: false,
                    formatter: value => {
                      if (parseFloat(value).toString() === "NaN") {
                        return value
                      }
                      // let v = Math.floor(100 * parseFloat(value)) / 100
                      // v = this.numUnitTransf(v)
                      // return v
                      if (item.unit != '%') {
                        return this.__tFormatUnit(value, item.unit)
                      } else { // %的不转换
                        return parseInt(value * 100) / 100 + item.unit
                      }
                    }
                  }
                })
                unitIndx++
              }
            }
            const lineData = item.data.map(im => ({
              value: [im.time, im.value, item.unit],
              label: {
                show: false
              },
            }))
            seriesData.push({
              type: 'line',
              name: JSON.parse(item.config).alias,
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < lineData.length) {
                      if(lineData[dataIndex + 1].value[1]  == null || lineData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == lineData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              smooth: true,
              yAxisIndex: unitIndxObj[(item.unit == null || item.unit == '') ? 'no-unit' : item.unit],
              itemStyle: {
                color: this.$$colors[index]
              },
              connectNulls: false,
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0, color: this.toColorRgba(this.$$colors[index], 0.3) // 0% 处的颜色
                  }, {
                    offset: 1, color: this.toColorRgba(this.$$colors[index], 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: lineData,
            })
          }
        })
      }
      this.options = {
        tooltip: {
          show: true,
          trigger: 'axis',
          formatter: function (params) {
            if (params == null || params.length == 0) {
              return ''
            }
            let str = ''
            str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />";
            params.forEach(param => {
              str += param.marker + (param.value[1] != null ? param.value[1] : '') + (param.value[2] != null ? param.value[2] : '') + "<br />";
            })
            return str;
          }
        },
        legend: {
          type: 'scroll',
          // padding: [2, 50],
          show: true,
          data: legendData,
          textStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
          },
        },
        dataZoom: [{
          type: 'slider',
          orient: 'horizontal',
          bottom: 20,
          xAxisIndex: 0,
          labelFormatter: params => {
            let str = utils.timestampToString(params, 'MM-dd HH:mm').replace(' ', '\n')
            return str
          }
        }],
        grid: {
          left: 20,
          right: 50,
          top: 60,
          bottom: 60,
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
          data: xAxisArr,
          min: xAxisArr[0],
          max: xAxisArr[xAxisArr.length - 1],
          splitNumber: xAxisArr.length <= 5 ? xAxisArr.length : 5,
          axisTick: {
            alignWithLabel: true
          },
          axisLine: {
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          axisLabel: {
            interval: 30,
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            // showMaxLabel: true,
            // hideOverlap: false,
            align: 'center',
            hideOverlap: true,
            formatter: function (value, index) {
              return utils.timestampToString(value, 'MM-dd HH:mm')
            }
          },
        },
        yAxis: yAxisOptions,
        series: seriesData
      }
      this.myChart.setOption(this.options, true)
    },
    resize() {
      this.$nextTick(() => {
        this.myChart && this.myChart.resize()
      })
    },
    toColorRgba(color, opacity) {
      // 16进制颜色值的正则
      const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
      // 把颜色变成小写
      let lColor = color.toLowerCase();
      if (reg.test(lColor)) {
        // 如果只有三位的值，需要转换成六位 #fff => #ffffff
        if (lColor.length == 4) {
          var colorNew = '#';
          for (var i = 1; i < 4; i += 1) {
            colorNew += lColor.slice(i, i + 1).concat(lColor.slice(i, i + 1));
          }
          lColor = colorNew;
        }
        // 处理六位的颜色值，转为RGB格式
        var colorChange = [];
        for (var i = 1; i < 7; i += 2) {
          colorChange.push(parseInt('0x' + lColor.slice(i, i + 2)));
        }
        var rgbaStr = 'rgba(' + colorChange.join(',') + ',' + opacity + ')';
        return rgbaStr;
      } else {
        return lColor;
      }
    },
    numUnitTransf(v) {
      if (v >= 10000 && v < 10000000) {
        v = Math.floor(v / 1000) + 'K'
      } else if (v >= 10000000 && v < 10000000000) {
        v = Math.floor(v / 1000000) + 'M'
      } else if (v >= 10000000000) {
        v = Math.floor(v / 1000000000) + 'G'
      }
      return v
    },
  },
}
</script>

<style lang="scss" scoped>
.realTimeChart-container {
  width: 900px;
  height: 390px;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 8px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;

  .loading {
    position: absolute;
    z-index: 9;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: var(--dashboard-err-notice-mask-bg);

    &-container {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -150px;
      margin-top: -70px;
      width: 300px;
      height: 140px;
      background: var(--dashboard-real-time-chart-loading-center-bg);
      border-radius: 8px;
    }

    &-icon {
      width: 100%;
      height: 90px;
    }

    &-text {
      text-align: center;
      color: var(--basic-font-color);
    }
  }
}
</style>
