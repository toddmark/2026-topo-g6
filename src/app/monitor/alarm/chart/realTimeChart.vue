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
      chartData: null,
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
      this.chartData = msg
      this.initChart()
      this.$nextTick(() => {
        this.loading = false
      })
    },
    initChart() {
      if (!this.chartData) {
        return
      }
      let xAxisArr = []
      const yAxisOptions = []
      const legendData = []
      const seriesData = []

      legendData.push({
        name: JSON.parse(this.chartData.config).alias,
        // 强制设置图形为圆。
        icon: 'circle',
      })
      if(this.chartData.data && this.chartData.data.length > 0 && this.chartData.data.length < 5) {
        const curTime = this.chartData.data[0].time
        const supplyNum = 5 - this.chartData.data.length
        for(let i = 1; i <= supplyNum; i++) {
          this.chartData.data.push({
            time: curTime + 3000 * i,
            value: null
          })
        }
      }
      this.chartData.data && this.chartData.data.length > 0 && this.chartData.data.forEach(im => {
        xAxisArr.push(im.time)
      })

      xAxisArr = Array.from(new Set(xAxisArr))
      xAxisArr.sort()
      let max = 0
      this.chartData.data.forEach(d => {
        if (max < d.value) {
          max = d.value
        }
      })
      if(max == 0) {
        max = 1
      }
      yAxisOptions.push({
        type: 'value',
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
            if (this.chartData.unit != '%') {
              return this.__tFormatUnit(value, this.chartData.unit)
            } else { // %的不转换
              return parseInt(value * 100) / 100 + this.chartData.unit
            }
          }
        }
      })
      const lineData = this.chartData.data.map(item => ({
        value: [item.time, item.value, this.chartData.unit],
        label: {
          show: false
        },
      }))
      seriesData.push({
        type: 'line',
        name: JSON.parse(this.chartData.config).alias,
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
          color: this.$$colors[0]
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
              offset: 0, color: this.toColorRgba(this.$$colors[0], 0.3) // 0% 处的颜色
            }, {
              offset: 1, color: this.toColorRgba(this.$$colors[0], 0) // 100% 处的颜色
            }],
            global: false // 缺省为 false
          }
        },
        data: lineData
      })
      this.options = {
        tooltip: {
          show: true,
          trigger: 'axis',
          formatter: function (params) {
            if (params == null || params.length == 0) {
              return ''
            }
            let str = ''
            str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm:ss') + "<br />";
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
          pageTextStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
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
            let str = utils.timestampToString(params, 'MM-dd HH:mm:ss').replace(' ', '\n')
            return str
          }
        }],
        grid: {
          left: 20,
          right: 60,
          top: 60,
          bottom: 60,
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
          min: xAxisArr[0],
          max: xAxisArr[xAxisArr.length - 1],
          splitNumber: 5,
          // interval: (xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / (xAxisArr.length < 5? xAxisArr.length - 1: 5),
          // interval: (xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / 5,
          // interval: xAxisArr.length < 6? parseInt((xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / (xAxisArr.length - 1)): parseInt((xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / 5),
          interval: parseInt((xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / 5),
          axisLine: {
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          // axisTick: {
          //   interval: parseInt((xAxisArr[xAxisArr.length - 1] - xAxisArr[0]) / 5),
          // },
          axisLabel: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
            width: 300,
            // showMinLabel: true,
            // showMaxLabel: true,
            // hideOverlap: false,
            formatter: function (value, index) {
              return utils.timestampToString(value, 'MM-dd HH:mm:ss')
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
