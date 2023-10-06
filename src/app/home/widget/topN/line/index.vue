<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'lineChart',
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
        this.form = [
          {
              "resourceId": 2,
              "resource": 2,
              "name": "2",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 11848,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "57",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 3075,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "58",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 2541,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "1",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 2183,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "5",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 1685,
              "resourceClass": "hmp4"
          }
        ]
        this.unit = 'bps'
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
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
              if(params && params.length > 0) {
                const p = params[0]
                if(p.value != null) {
                  return p.marker + p.name + ':' + p.value[1]
                } else {
                  return p.marker + p.name
                }
              } else {
                return ''
              }
            }
          },
          toolbox: {
            show: false
          },
          legend: {
            type: 'scroll',
            padding: [5, 50],
            bottom : '8',
            show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
            textStyle: {
              color: []
            },
          },
          dataZoom: [{
            type: 'slider',
            orient: 'horizontal',
            bottom: 40,
            xAxisIndex: 0,
          }],
          grid: {
            top: 48,
            left: 20,
            right: 20,
            bottom: '80',
            containLabel: true
          },
          axisPointer: {
            show: true
          },
          xAxis: {
            type: 'category',
            data: this.form.map(item => item.name),
            axisLabel: {
              hideOverlap: true,
            },
            axisLine: {
              show: false
            }
          },
          yAxis: {
            type: 'value',
            splitLine: {
              show: true,
              lineStyle: {
                type: 'dashed'
              },
              color: ['#DEDEDE'] ,
            },
            axisLine: {
              show: true,
            },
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
          series: {
            type: 'line',
            symbolSize:0,
            areaStyle: {},
            emphasis: {
              focus: 'series'
            },
            label: {
              show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
            },
            data: this.form.map(im => [im.name, im.value])
          }
        }
        this.myChart.setOption(this.options, true)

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
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>