<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'pieChart',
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
            top: 23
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
            },
            top: 30
          },
          tooltip: {
            formatter(params) {
              return params.name + '：' + params.value
            },
          },           
          series: [
          {
              type: 'pie',
              center: ['50%', '50%'],
              radius: ['30%', '50%'],
              data: this.form.map(item => ({value: item.value, name: item.name})),
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
              },
              label: {
                position: 'inside',
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                formatter(params) {
                  return params.value != 0? params.value: ''
                },
                show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
              }
            }
          ]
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
  .pieChart-container {
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>