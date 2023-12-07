<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'barChart',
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
        unit: '',
        isBeeper: false,
        theme: 'dark'
      }
    },
    mounted() {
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
        widgetService.queryWidgetByName('topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem,
          topN: this.settingData.topN,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0].list != null? res.data[0].list: []
            this.unit = res.data[0].unit
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            const series = [{
              type: 'bar',
              data: this.form.map((item, index) => ({
                name: item.label,
                value: [item.label, item.value],
                itemStyle: {
                  color: '#2F8FFF'
                },
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  offset: [25, 0],
                  position: 'right',
                  show: item.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                }
              })),
              encode: {
                  x: 1,
                  y: 0,
              },
            }]
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: this.unit,
                subtextStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
              },
              tooltip: {
                formatter(params) {
                  if(params == null) {
                    return ''
                  }
                  if(params.value != null) {
                    return params.marker + params.name + ':' + params.value[1]
                  } else {
                    return params.marker + params.name
                  }
                }
              },
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                textStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
                },
              },
              grid: {
                top: 40,
                left: 20,
                right: 50,
                bottom: 20,
              },
              xAxis: {
                type: 'value',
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
                }
              },
              yAxis: {
                type: 'category',
                // data: this.form.map(item => item.name),
                data: this.form.map(item => item.label).reverse(),
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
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
        return widgetService.queryWidgetByName('topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem,
          topN: this.settingData.topN,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0].list != null? res.data[0].list: []
            this.unit = res.data[0].unit
            const series = [{
              type: 'bar',
              data: this.form.map((item, index) => ({
                name: item.label,
                value: [item.label, item.value],
                itemStyle: {
                  color: '#2F8FFF'
                },
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  offset: [25, 0],
                  position: 'right',
                  show: item.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                }
              })),
              encode: {
                  x: 1,
                  y: 0,
              },
            }]
            this.options.title.subtext = this.unit
            this.options.yAxis.data = this.form.map(item => item.label).reverse()
            this.options.series = series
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
  .barChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>