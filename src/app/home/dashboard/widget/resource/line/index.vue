<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="init"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"

export default {
  name: 'lineChart',
  mixins: [onThemeChanged],
  components: {
    errNotice,
    noData
  },
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      myChart: null,
      form: null,
      options: null,
      isBeeper: false,
      showNoData: false
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },
  methods: {
    init() {
      widgetService.queryWidgetByName.call(this, 'resource', {
        resource: this.settingData.resource,
        properties: "resource,workingState,offline,unknown"
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data
          if (!this.$refs.chart) {
            return
          }
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          this.showNoData = false
          if (this.myChart == null || this.myChart.isDisposed()) {
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
          }

          let maxValue = 0

          const workingStateSeriesData = this.form.map((item, index) => {
            if (maxValue < item.workingState) {
              maxValue = item.workingState
            }
            return {
              value: [item.label, item.workingState, item],
              label: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.workingState != null && item.workingState != 0,
              }
            }
          })
          const offlineSeriesData = this.form.map((item, index) => {
            if (maxValue < item.offline) {
              maxValue = item.offline
            }
            return {
              value: [item.label, item.offline, item],
              label: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.offline != null && item.offline != 0,
              }
            }
          })
          const unknownSeriesData = this.form.map((item, index) => {
            if (maxValue < item.unknown) {
              maxValue = item.unknown
            }
            return {
              value: [item.label, item.unknown, item],
              label: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.unknown != null && item.unknown != 0,
              }
            }
          })
          const series = [
            {
              type: 'line',
              name: '在线数量',
              itemStyle: {
                color: '#339F28'
              },
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < workingStateSeriesData.length) {
                      if(workingStateSeriesData[dataIndex + 1].value[1]  == null || workingStateSeriesData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == workingStateSeriesData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(workingStateSeriesData[dataIndex - 1].value[1]  == null || workingStateSeriesData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((workingStateSeriesData[dataIndex - 1].value[1]  != null && workingStateSeriesData[dataIndex - 1].value[1]  !== '') || (workingStateSeriesData[dataIndex + 1].value[1]  != null && workingStateSeriesData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0,
                    color: this.toColorRgba('#339F28', 0.3) // 0% 处的颜色
                  }, {
                    offset: 1,
                    color: this.toColorRgba('#339F28', 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: workingStateSeriesData,
            },
            {
              type: 'line',
              name: '离线数量',
              itemStyle: {
                color: '#EC3F3F'
              },
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < offlineSeriesData.length) {
                      if(offlineSeriesData[dataIndex + 1].value[1]  == null || offlineSeriesData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == offlineSeriesData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(offlineSeriesData[dataIndex - 1].value[1]  == null || offlineSeriesData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((offlineSeriesData[dataIndex - 1].value[1]  != null && offlineSeriesData[dataIndex - 1].value[1]  !== '') || (offlineSeriesData[dataIndex + 1].value[1]  != null && offlineSeriesData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0,
                    color: this.toColorRgba('#EC3F3F', 0.3) // 0% 处的颜色
                  }, {
                    offset: 1,
                    color: this.toColorRgba('#EC3F3F', 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: offlineSeriesData,
            },
            {
              type: 'line',
              name: '未知数量',
              itemStyle: {
                color: '#D9D9D9'
              },
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < unknownSeriesData.length) {
                      if(unknownSeriesData[dataIndex + 1].value[1]  == null || unknownSeriesData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == unknownSeriesData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(unknownSeriesData[dataIndex - 1].value[1]  == null || unknownSeriesData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((unknownSeriesData[dataIndex - 1].value[1]  != null && unknownSeriesData[dataIndex - 1].value[1]  !== '') || (unknownSeriesData[dataIndex + 1].value[1]  != null && unknownSeriesData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0,
                    color: this.toColorRgba('#D9D9D9', 0.3) // 0% 处的颜色
                  }, {
                    offset: 1,
                    color: this.toColorRgba('#D9D9D9', 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: unknownSeriesData,
            }
          ]

          if(maxValue == 0) {
            maxValue = 1
          }
          this.options = {
            toolbox: {
              show: false
            },
            legend: {
              type: 'scroll',
              show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
              // data: legendData,
              pageTextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
              },
            },
            grid: {
              top: 50,
              left: 20,
              right: 20,
              bottom: 20,
            },
            tooltip: {
              show: true,
              trigger: 'axis',
              className: 'port-detail-tooltip',
              formatter: function (params) {
                if (params == null || params.length == 0) {
                  return ''
                }
                return `
                  ${params[0].data.value[0]}<br/>
                  资源数量: ${params[0].data.value[2].count}<br/>
                  在线数量: ${params[0].data.value[2].workingState}<br/>
                  离线数量: ${params[0].data.value[2].offline}<br/>
                  未知数量: ${params[0].data.value[2].unknown}<br/>
                  在线率: ${params[0].data.value[2].count === 0 ? '--': (parseInt(params[0].data.value[2].workingState * 10000 / params[0].data.value[2].count) / 100 + '%')}<br/>
                `
              }
            },
            xAxis: {
              type: 'category',
              data: this.form.map(item => item.label),
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              }
            },
            yAxis: {
              type: 'value',
              interval: Math.ceil(maxValue / 5),
              splitNumber: 5,
              min: 0,
              max: Math.ceil(maxValue / 5) * 5,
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
                formatter: function (value) {
                  if (parseFloat(value).toString() === "NaN") {
                    return value
                  }
                  return Math.floor(100 * parseFloat(value)) / 100
                }
              }
            },
            series: series
          }
          this.myChart.setOption(this.options, true)
          this.myChart.on('legendselectchanged', params => {
            const series = this.options.series.filter(seri => params.selected[seri.name])
            let maxValue = 0
            series.forEach(seri => {
              seri.data && seri.data.forEach(d => {
                if (maxValue < d.value[1]) {
                  maxValue = d.value[1]
                }
              })
            })
            if(maxValue == 0) {
              maxValue = 1
            }
            this.options.legend.selected = params.selected
            this.options.yAxis.interval = Math.ceil(maxValue / 5)
            this.options.yAxis.max = Math.ceil(maxValue / 5) * 5
            this.myChart.setOption(this.options, true)
          })
          this.isBeeper = true
        } else {
          this.$refs.errNotice.open(res.message)
        }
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
    refreshSize() {
      this.myChart && this.myChart.resize()
    },
  }
}
</script>

<style lang="scss" scoped>
.lineChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;
}
</style>
