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
import utils from '@/utils/utils.js'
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
      beginTime: null,
      endTime: null,
      levelEnumOptions: {},
      // leverColor: {'1':'#44B2FF', '2':'#F2EB40', '3':'#F88240', '4':'#AC2DE9', '5':'#F84040'},
      isBeeper: false,
      showNoData: false
    }
  },
  mounted() {
    const dictionaryCache = this.$store.getters.dictionaryInfo
    dictionaryCache['monitor_detector_level'].options.forEach(op => {
      this.levelEnumOptions['' + op.value] = op.label
    })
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
      this.getTimeRangeTime(this.settingData)
      widgetService.queryWidgetByName.call(this, 'alarm_trend', {
        beginTime: this.beginTime,
        endTime: this.endTime,
        config: this.settingData,
        alarmLevel: this.settingData.alarmLevel.join(','),
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0]
          if (!this.$refs.chart) {
            return
          }
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
            }
            this.showNoData = true
            return
          }

          // 取第一个等级的第一条数据点，判断date和time的差值
          let reserveFormat = 'M'
          const firstData = this.form[this.settingData.alarmLevel[0]][0]
          const diff = firstData.time - firstData.date
          if(diff <= 60 * 60 * 1000) { // 小于1小时，显示到分
            reserveFormat = 'M'
          } else if(diff == 60 * 60 * 1000 || diff == 4 * 60 * 60 * 1000) { // 等于1小时或者4小时，显示到时
            reserveFormat = 'H'
          } else if(diff >= 24 * 60 * 60 * 1000) { // 等于1天，显示到天
            reserveFormat = 'D'
          }

          const series = []
          let xAxisArr = []
          const legendData = []
          const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a, b) => {
            return b - a
          })
          if (!levelArr || levelArr.length == 0) {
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
          levelArr.forEach(l => {
            const seriesData = this.form[l].map(d => {
              if (maxValue < d.value) {
                maxValue = d.value
              }
              d.date = this.cutTime(reserveFormat, d.date)
              xAxisArr.push(d.date)
              return {
                value: [d.date, d.value],
                label: {
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  show: d.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                },
              }
            })
            // 此处填充查询起点的x轴，并填充一个null点，为了让tooltip能不会自动捕捉到后面较远处的第一个值不为0的点
            if(!xAxisArr.includes(this.beginTime)) {
              xAxisArr.unshift(this.beginTime)
              seriesData.unshift({
                value: [this.beginTime, null],
                label: {
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  show: false,
                },
              })
            }
            xAxisArr = Array.from(new Set(xAxisArr))
            xAxisArr.sort()
            series.push({
              type: 'line',
              name: this.levelEnumOptions[l],
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < seriesData.length) {
                      if(seriesData[dataIndex + 1].value[1]  == null || seriesData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == seriesData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(seriesData[dataIndex - 1].value[1]  == null || seriesData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((seriesData[dataIndex - 1].value[1]  != null && seriesData[dataIndex - 1].value[1]  !== '') || (seriesData[dataIndex + 1].value[1]  != null && seriesData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              smooth: true,
              connectNulls: false,
              data: seriesData,
              itemStyle: {
                color: this.__getAlarmLevelColorValue(l)
              }
            })
            legendData.push({
              name: this.levelEnumOptions[l],
              // 强制设置图形为圆。
              icon: 'circle',
            })
          })
          if(maxValue == 0) {
            maxValue = 1
          }
          this.options = {
            tooltip: {
              show: true,
              trigger: 'axis',
              className: 'port-detail-tooltip',
              formatter: params => {
                if (params == null || params.length == 0) {
                  return ''
                }
                let str = ''
                params.forEach(param => {
                  if(param.value[1] != null) {
                    str += param.marker + param.seriesName + " : " + param.value[1] + "<br />";
                  }
                })
                if(str) {
                  // str = utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />" + str;
                  str = this.cutFormatterDate(params[0].value[0], reserveFormat) + "<br />" + str;
                }
                return str;
              }
            },
            toolbox: {
              show: false
            },
            legend: {
              type: 'scroll',
              show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
              data: legendData,
              pageTextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
              },
            },
            grid: {
              top: 45,
              left: 20,
              right: 50,
              bottom: 40,
              containLabel: true
            },
            dataZoom: [{
              type: 'slider',
              orient: 'horizontal',
              bottom: 15,
              height: 20,
              xAxisIndex: 0,
              labelFormatter: params => {
                // let str = utils.timestampToString(params, 'MM-dd HH:mm').replace(' ', '\n')
                let str = this.cutFormatterDate(params, reserveFormat).replace(' ', '\n')
                return str
              }
            }],
            xAxis: {
              type: 'time',
              boundaryGap: false,
              data: xAxisArr,
              min: this.cutTime(reserveFormat, this.beginTime),
              max: this.cutTime(reserveFormat, this.endTime),
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                showMaxLabel: true,
                formatter: value => {
                  // return utils.timestampToString(value, 'MM-dd HH:mm')
                  return this.cutFormatterDate(value, reserveFormat)
                }
              },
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
              },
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
    getTimeRangeTime(settingData) {
      if (settingData.timeRange === '1') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '3') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 3
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '7') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 7
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '30') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 30
        this.endTime = times.getTime()
      } else if (settingData.timeRange === 'custom') {
        this.beginTime = new Date(settingData.dateTimeRange[0]).getTime()
        this.endTime = new Date(settingData.dateTimeRange[1]).getTime()
      } else if (settingData.timeRange === 'few') {
        const times = new Date()
        this.beginTime = times.getTime() - 3600000 * settingData.fewHours
        this.endTime = times.getTime()
      }
      this.beginTime = this.resetBeginTime(this.beginTime, this.endTime)
    },
    refreshSize() {
      this.myChart && this.myChart.resize()
    },
    cutTime(reserveFormat, diff) {
      let date = new Date(diff);
      if(reserveFormat == 'M') {  // 显示到分
        date.setSeconds(0, 0)
      } else if(reserveFormat == 'H') { // 显示到时
        date.setMinutes(0, 0, 0)
      } else if(reserveFormat == 'D') { // 显示到天
        date.setHours(0, 0, 0, 0)
      }
      return date.getTime();
    },
    cutFormatterDate(value, reserveFormat) {
      if(reserveFormat == 'M') {  // 显示到分
        return utils.timestampToString(value, 'MM-dd HH:mm') 
      } else if(reserveFormat == 'H') { // 显示到时
        return utils.timestampToString(value, 'MM-dd HH')
      } else if(reserveFormat == 'D') { // 显示到天
        return utils.timestampToString(value, 'MM-dd') 
      }
      return utils.timestampToString(value, 'MM-dd HH:mm') 
    },
    resetBeginTime(beginTime, endTime) {
      const time = (endTime - beginTime) / 20 / 1000;
      if (time > 6 * 60 * 60) {
        beginTime = beginTime + 24 * 60 * 60 * 1000
        beginTime = this.cutTime('D', beginTime)
      }
      return beginTime
    }
  }
}
</script>

<style lang="scss" scoped>
.lineChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
}
</style>
