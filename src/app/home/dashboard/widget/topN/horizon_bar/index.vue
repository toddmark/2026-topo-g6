<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'barChart',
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
            const series = []
            this.form.forEach((item, index) => {
              series.push({
                type: 'bar',
                name: item.label,
                barMaxWidth: 100,
                data: [{
                  value: [item.label, item.value],
                  label: {
                    show: item.value != 0
                  }
                }],
                encode: {
                    x: 1,
                    y: 0,
                },
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  align: 'center',
                  position: 'top'
                }
              })
            })
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: this.unit,
                subtextStyle: {
                },
                padding: [5, 15],
              },
              tooltip: {
                show: true,
                trigger: 'item',
                formatter(params) {
                  const p = params[params.length -1]
                  if(p == null) {
                    return ''
                  }
                  if(p.value != null) {
                    return p.marker + p.name + ':' + p.value[1]
                  } else {
                    return p.marker + p.name
                  }
                }
              },
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                padding: [5, 50],
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                textStyle: {
                  color: []
                }
              },
              grid: {
                top: 60,
                left: 20,
                right: 20,
                bottom: 20,
                containLabel: true
              },
              axisPointer: {
                show: true
              },
              xAxis: {
                type: 'value',
                axisLabel: {
                  show: true,
                  // formatter: function (value) {
                  //   if(parseFloat(value).toString() === "NaN") {
                  //     return value
                  //   }
                  //   return Math.floor(100 * parseFloat(value)) / 100
                  // }
                }
              },
              yAxis: {
                type: 'category',
                // data: this.form.map(item => item.name),
                data: this.form.map(item => item.label).reverse(),
                axisLabel: {
                  hideOverlap: true,
                },
                axisLine: {
                  show: false
                }
              },
              series: series
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$message.error(res.message);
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
            const series = []
            this.form.forEach((item, index) => {
              series.push({
                type: 'bar',
                name: item.label,
                barMaxWidth: 100,
                data: [{
                  value: [item.label, item.value], 
                }],
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  align: 'center',
                  position: 'top'
                }
              })
            })
            this.options.title.subtext = this.unit
            this.options.yAxis.data = this.form.map(item => item.label)
            this.options.series = series
            this.myChart.setOption(this.options, true)
          } else {
            this.$message.error(res.message);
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