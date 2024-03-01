<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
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
        isBeeper: false,
        theme: 'dark',
        showNoData: false
      }
    },
    mounted() {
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
        widgetService.queryWidgetByName.call(this, 'resource', {
          resource: this.settingData.resource,
          properties: this.settingData.propertiesArr.join(',')
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            if(!this.form) {
              this.showNoData = true
              return
            }
            if(!this.settingData.propertiesArr || this.settingData.propertiesArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            const series = []
            const legendData = []
            this.settingData.propertiesArr.forEach(prop => {
              let seriesData = null
              if(prop == 'resource') {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.count],
                  itemStyle: {
                    color: '#2F8FFF'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.count != null && item.count != 0,
                  }
                }))
              } else if(prop == 'workingState') {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.workingState],
                  itemStyle: {
                    color: '#4BC53F'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.workingState != null && item.workingState != 0,
                  }
                }))
              } else {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.alarm],
                  itemStyle: {
                    color: '#E52626'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.alarm != null && item.alarm != 0,
                  }
                }))
              }
              legendData.push({
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                itemStyle: {
                  color: prop == 'resource'? '#2F8FFF': prop == 'workingState'? '#4BC53F': '#E52626'
                },
              })
              series.push({
                type: 'bar',
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                data: seriesData,
              })
            })

            this.options = {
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
              grid: {
                top: 50,
                left: 20,
                right: 20,
                bottom: 20,
              },
              tooltip: {},
              xAxis: {
                type: 'category',
                data: this.form.map(item => item.label),
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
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
      repaitChart() {
        widgetService.queryWidgetByName.call(this, 'resource', {
          resource: this.settingData.resource,
          properties: this.settingData.propertiesArr.join(',')
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            if(!this.form) {
              this.showNoData = true
              return
            }
            if(!this.settingData.propertiesArr || this.settingData.propertiesArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            const series = []
            const legendData = []
            this.settingData.propertiesArr.forEach(prop => {
              let seriesData = null
              if(prop == 'resource') {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.count],
                  itemStyle: {
                    color: '#2F8FFF'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.count != null && item.count != 0,
                  }
                }))
              } else if(prop == 'workingState') {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.workingState],
                  itemStyle: {
                    color: '#4BC53F'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.workingState != null && item.workingState != 0,
                  }
                }))
              } else {
                seriesData = this.form.map((item, index) => ({
                  value: [item.label, item.alarm],
                  itemStyle: {
                    color: '#E52626'
                  },
                  label: {
                    color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.alarm != null && item.alarm != 0,
                  }
                }))
              }
              legendData.push({
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                itemStyle: {
                  color: prop == 'resource'? '#2F8FFF': prop == 'workingState'? '#4BC53F': '#E52626'
                },
              })
              series.push({
                type: 'bar',
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                data: seriesData,
              })
            })

            this.options.legend.data = legendData
            this.options.xAxis.data = this.form.map(item => item.label)
            this.options.series = series
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
    },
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