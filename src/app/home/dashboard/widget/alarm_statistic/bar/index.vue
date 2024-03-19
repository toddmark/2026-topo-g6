<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="init"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import noData from "@/app/home/components/no-data"

   export default {
    name: 'barChart',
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
        levelEnumOptions: {},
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
        widgetService.queryWidgetByName.call(this, 'alarm_statistic', {
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            if(!this.$refs.chart) {
              return
            }
            if(!this.form) {
              if(this.myChart) {
                this.myChart.dispose()
              }
              this.showNoData = true
              return
            }
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              if(this.myChart) {
                this.myChart.dispose()
              }
              this.showNoData = true
              return
            }
            this.showNoData = false  
            if(this.myChart == null || this.myChart.isDisposed()) {
              this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            }
            const series = [{
              type: 'bar',
              data: levelArr.map(l => ({
                name: this.levelEnumOptions[l],
                value: [this.levelEnumOptions[l], this.form[l]],
                itemStyle: {
                  color: this.__getAlarmLevelColorValue(l)
                }
              })),
              label: {
                color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
              },
            }]
            this.options = {
              toolbox: {
                show: false
              },
              // legend: {
              //   type: 'scroll',
              //   show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
              // },
              grid: {
                top: 60,
                left: 20,
                right: 20,
                bottom: 20,
              },
              tooltip: {
                className: 'port-detail-tooltip',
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
              series: series
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
    }
  }
</script>

<style lang="scss" scoped>
  .barChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>