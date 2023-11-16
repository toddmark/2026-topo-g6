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
              },
              dataZoom: [{
                type: 'slider',
                orient: 'horizontal',
                bottom: 20,
                xAxisIndex: 0,
              }],
              xAxis: {
                type: 'category',
                data: this.form.map(item => item.label),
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
                axisLine: {
                  show: true,
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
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
                  // formatter: function (value) {
                  //   if(parseFloat(value).toString() === "NaN") {
                  //     return value
                  //   }
                  //   return Math.floor(100 * parseFloat(value)) / 100
                  // }
                }
              },
              series: {
                type: 'line',
                symbolSize: 4,
                areaStyle: {},
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
                data: this.form.map(im => ({
                  value: [im.label, im.value],
                  label: {
                    show: im.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  }
                }))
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
            this.options.title.subtext = this.unit
            this.options.xAxis.data = this.form.map(item => item.label)
            this.options.series.data = this.form.map(im => ({
              value: [im.label, im.value],
              label: {
                show: im.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
              }
            }))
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