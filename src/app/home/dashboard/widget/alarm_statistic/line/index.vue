<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'lineChart',
    components: {
      errNotice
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
        levelEnumOptions: {},
        isBeeper: false,
        theme: 'dark'
      }
    },
    mounted() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      dictionaryCache['monitor_detector_level'].options.forEach(op => {
        this.levelEnumOptions['' + op.value] = op.label
      })
      this.init()
      window.addEventListener('resize', this.resize)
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
        widgetService.queryWidgetByName('alarm_statistic', {
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: '个',
                subtextStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
              },
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
              },
              tooltip: {},
              grid: {
                top: 60,
                left: 20,
                right: 20,
                bottom: 20,
              },
              xAxis: {
                type: 'category',
                data: levelArr.map(l => this.levelEnumOptions[l]),
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                }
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
                }
              },
              series: {
                type: 'line',
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                },
                lineStyle: {
                  color: '#F84040'
                },
                data: levelArr.map(l => [this.levelEnumOptions[l], this.form[l]])
              }
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })

      },
      repaitChart() {
        widgetService.queryWidgetByName('alarm_statistic', {
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            this.options.xAxis.data = levelArr.map(l => this.levelEnumOptions[l])
            this.options.series.data = levelArr.map(l => [this.levelEnumOptions[l], this.form[l]])
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      resize() {
        this.$nextTick(() => {
          this.myChart && this.myChart.resize()
        })
      }
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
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