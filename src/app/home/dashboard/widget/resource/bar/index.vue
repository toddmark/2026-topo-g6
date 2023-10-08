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
        widgetService.queryWidgetByName('resource', {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            const series = []
            this.form.forEach((item, index) => {
              series.push({
                type: 'bar',
                name: item.label,
                barMaxWidth: 100,
                data: [{
                  value: [item.label, item.count], 
                }],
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
                subtext: '个',
                subtextStyle: {
                },
                padding: [5, 15],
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
                show: false
              },
              xAxis: {
                type: 'category',
                data: this.form.map(item => item.label),
                axisLabel: {
                  hideOverlap: true,
                },
                axisLine: {
                  show: false
                }
              },
              yAxis: {
                type: 'value',
                axisLabel: {
                  show: true,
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
            this.$message.error(res.message);
          }
        })
        
      },
      repaitChart() {
        widgetService.queryWidgetByName('resource', {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            const series = []
            this.form.forEach((item, index) => {
              series.push({
                type: 'bar',
                name: item.label,
                barMaxWidth: 100,
                data: [{
                  value: [item.label, item.count], 
                }],
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  align: 'center',
                  position: 'top'
                }
              })
            })
            this.options.xAxis.data = this.form.map(item => item.label)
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