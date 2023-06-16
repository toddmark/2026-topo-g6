<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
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
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', () => {
        this.$nextTick(() => {
          this.myChart.resize()
        })
      })
    },
    methods: {
      init() {
        widgetService.queryWidgetByName(this.settingData.name, {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.myChart = echarts.init(this.$refs.chart)
            this.options = {
              title: {
                subtext: '单位：个',
                subtextStyle: {
                },
                padding: [5, 15],
              },
              toolbox: {
                show: false
              },
              legend: {
                show: true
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
                type: 'category',
                data: this.form.map(item => item.label),
                axisLine: {
                  show: false
                }
              },
              yAxis: {
                type: 'value'
              },
              series: {
                type: 'bar',
                data: this.form.map(item => item.count),
                label: {
                  show: this.settingData.showLegend,
                  align: 'center',
                  position: 'top'
                }
              }
            }
            this.myChart.setOption(this.options, true)
            setTimeout(() => {
              widgetService.queryWidgetByName(this.settingData.name, {resource: this.settingData.resource}).then(res => {
                if(res.status == 200) {
                  this.form = res.data
                  this.options.xAxis.data = this.form.map(item => item.label)
                  this.options.series.data = this.form.map(item => item.count)
                  this.myChart.setOption(this.options, true)
                } else {
                  this.$message.error(res.message);
                }
              })
            }, this.settingData.frequency)
          } else {
            this.$message.error(res.message);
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
    background: #fff;
  }
</style>