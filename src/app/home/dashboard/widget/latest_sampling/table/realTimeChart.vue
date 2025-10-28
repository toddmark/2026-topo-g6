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
import { getDecimalPlaces } from "@/utils/index";
import utils from '@/utils/utils.js'
import WidgetExecutor from '@/api/home/widget/widgetExecutor.js';
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js"
import { isDataHasDecimal, getYAxisInterval } from "./utils/index.js"

export default {
  name: 'realTimeChart',
  mixins: [formatTargetUnit],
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
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
    if(this.widgetExecutor) {
      this.widgetExecutor.disconnect()
    }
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
      if (!this.$refs.chart) {
        return
      }
      this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
      this.loading = true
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
      this.$errorTip("采集器连接失败", {
        confirmFn: () => {
          this.$emit("close");
        },
      });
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
      this.chartData.config = JSON.parse(this.chartData.config)
      let xAxisArr = []
      const yAxisOptions = []
      const legendData = []
      const seriesData = []
      const isHasDecimal = isDataHasDecimal({ data: this.chartData.data })

      legendData.push({
        name: this.chartData.config.alias,
        // 强制设置图形为圆。
        icon: 'circle',
      })
      this.chartData.data && this.chartData.data.length > 0 && this.chartData.data.forEach(im => {
        xAxisArr.push(im.time)
      })
      xAxisArr = Array.from(new Set(xAxisArr))
      xAxisArr.sort()
      let max = 0
      let min = 0
      this.chartData.data.forEach(d => {
        if (max < d.value) {
          max = d.value
        }
        if(min > d.value) {
          min = d.value
        }
      })
      if(min == 0 && max == 0) {
        max = 1
      }
      const targetUnit = this.__getTargetUnit(Math.max(Math.abs(max), Math.abs(min)), this.chartData.unit, this.chartData.indicatorName, this.chartData.indicatorItemName || this.chartData.config.itemName)
      yAxisOptions.push({
        type: 'value',
        interval: getYAxisInterval({ max, min, isHasDecimal }),
        splitNumber: 5,
        min: min,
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
          formatter: value => {
            if (parseFloat(value).toString() === "NaN") {
              return value
            }
            if(targetUnit) {
              return this.__tFormatTargetUnit({value, unit: this.chartData.unit, targetUnit, indicatorName: this.chartData.indicatorName, itemName: this.chartData.indicatorItemName|| this.chartData.config.itemName})
            } else {
              const fixed = getDecimalPlaces({num: value})
              return this.__indicatoItemFormatUnit({value: value, unit: this.chartData.unit, fixed, indicatorName: this.chartData.indicatorName, itemName: this.chartData.indicatorItemName || this.chartData.config.itemName})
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
      let linearY = -1
      if(lineData.find(ld => ld.value[1] > 0)) {
        linearY = 1
      }
      seriesData.push({
        type: 'line',
        name: this.chartData.config.alias,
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
            y: linearY < 0? 1: 0,
            x2: 0,
            y2: linearY > 0? 1: 0,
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
          formatter: params => {
            if (params == null || params.length == 0) {
              return ''
            }
            let str = ''
            params.forEach(param => {
              if(param.value[1] != null) {
                if(targetUnit) {
                  str += param.marker + this.__tFormatTargetUnit({value: param.value[1], unit: param.value[2], targetUnit, indicatorName: this.chartData.indicatorName, itemName: this.chartData.indicatorItemName || this.chartData.config.itemName}) + "<br />";
                } else {
                  const fixed = getDecimalPlaces({num: param.value[1]})
                  str += param.marker + this.__indicatoItemFormatUnit({value: param.value[1], unit: param.value[2], fixed, indicatorName: this.chartData.indicatorName, itemName: this.chartData.indicatorItemName || this.chartData.config.itemName}) + "<br />";
                }
              }
            })
            if(str) {
              str = utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />" + str;
            }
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
          bottom: 15,
          height: 20,
          xAxisIndex: 0,
          labelFormatter: params => {
            let str = utils.timestampToString(xAxisArr[params], 'MM-dd HH:mm:ss').replace(' ', '\n')
            return str
          },
          textStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
          }
        }],
        grid: {
          left: 20,
          right: 60,
          top: 60,
          bottom: 40,
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          axisLine: {
            show: false, onZero: false,
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          splitLine: {
            show: false,
            lineStyle: {
              type: "dashed",
              color: "#E5E5E5",
              width: 1,
            },
          },
          axisLabel: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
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
