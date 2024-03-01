<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import utils from '@/utils/utils.js'
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import noData from "@/app/home/components/no-data"

   export default {
    name: 'lineChart',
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
        leverColor: {'1':'#44B2FF', '2':'#F2EB40', '3':'#F88240', '4':'#AC2DE9', '5':'#F84040'},
        isBeeper: false,
        theme: 'dark',
        showNoData: false
      }
    },
    mounted() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      dictionaryCache['monitor_detector_level'].options.forEach(op => {
        this.levelEnumOptions['' + op.value] = op.label
      })
      this.init()
      this.theme = window.localStorage.getItem('theme') || 'dark'
      const _this = this
      window.addEventListener("setItemEvent",function(e){
        if(e.key === "theme"){
          _this.theme = e.newValue
          _this.init()
        }
      })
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
          if(res.status == 200) {
            this.form = res.data[0]
            if(!this.form) {
              this.showNoData = true
              return
            }
            const series = []
            const legendData = []
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            levelArr.forEach(l => {
              series.push({
                type: 'line',
                name: this.levelEnumOptions[l],
                smooth: true,
                data: this.form[l].map(d => ({
                  value: [d.time, d.value],
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: d.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  },
                })),
                itemStyle: {
                  color: this.leverColor[l]
                }
              })
              legendData.push({
                name: this.levelEnumOptions[l],
                // 强制设置图形为圆。
                icon: 'circle',
              })
            })
            this.options = {
              tooltip: {
                show: true,
                trigger: 'axis',
                formatter: function(params) {
                  if(params == null || params.length == 0) {
                    return ''
                  }
                  let str = ''
                  str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />";
                  params.forEach(param => {
                    str += param.marker + param.seriesName + " : " + param.value[1] + (param.value[2] != null? param.value[2]: '') + "<br />";
                  })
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
                textStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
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
              xAxis: {
                type: 'time',
                boundaryGap: false,
                min: this.beginTime,
                max: this.endTime,
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  formatter: function (value, index) {
                      return utils.timestampToString(value, 'MM-dd HH:mm')
                  }
                },
              },
              yAxis: {
                type: 'value',
                minInterval: 1,
                splitLine: {
                  lineStyle: {
                    color: [
                      this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                    ]
                  }
                },
                axisTick: {
                  lineStyle: {
                    color: this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  formatter: function (value) {
                    if(parseFloat(value).toString() === "NaN") {
                      return value
                    }
                    return Math.floor(100 * parseFloat(value)) / 100
                  }
                },
              },
              series: series
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })

      },
      repaitChart() {
        this.getTimeRangeTime(this.settingData)
        widgetService.queryWidgetByName.call(this, 'alarm_trend', {
          beginTime: this.beginTime,
          endTime: this.endTime,
          config: this.settingData,
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            if(!this.form) {
              this.showNoData = true
              return
            }
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false 
            const series = []
            levelArr.forEach(l => {
              series.push({
                type: 'line',
                name: this.levelEnumOptions[l],
                smooth: true,
                data: this.form[l].map(d => ({
                  value: [d.time, d.value],
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: d.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  },
                })),
                itemStyle: {
                  color: this.leverColor[l]
                }
              })

            })
            this.options.xAxis.min = this.beginTime
            this.options.xAxis.max = this.endTime
            this.options.series = series
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      getTimeRangeTime(settingData) {
        if(settingData.timeRange === '1') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '3') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*3
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '7') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*7
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '30') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*30
          this.endTime = times.getTime()
        } else if(settingData.timeRange === 'custom') {
          this.beginTime = new Date(settingData.dateTimeRange[0]).getTime()
          this.endTime = new Date(settingData.dateTimeRange[1]).getTime()
        } else if(settingData.timeRange === 'few') {
          const times = new Date()
          this.beginTime = times.getTime() - 3600000 * settingData.fewHours
          this.endTime = times.getTime()
        }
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
