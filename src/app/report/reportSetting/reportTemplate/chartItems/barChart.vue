<template>
  <div class="barChart-container">
    <div :id="'main' + index" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'barChart',
    props: ['index', 'chartHeight', 'chartWidth'],
    data() {
      return {
        myChart: null,
        data: {
          dataSource: {
            title: {
              text: 'CPU使用率'
            },
            xAxis: [20, 25, 30],
            series: [{
              type: 'bar',
              name: '192.168.1.1',
              barMaxWidth: 100,
              data: [32.0, 38.0, 40.0]
            }, {
              type: 'bar',
              name: '192.168.1.2',
              barMaxWidth: 100,
              data: [50.0, 55.0, 60.0]
            }]
          }
        }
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
        this.myChart = echarts.init(document.getElementById('main' + this.index), 'hiteTheme')
        this.myChart.setOption({
          title: this.data.dataSource.title,
          toolbox: {
            show: false
          },
          legend: {
            type: 'scroll',
            padding: [5, 50],
            textStyle: {
              color: []
            },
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
            data: this.data.dataSource.xAxis,
            axisLabel: {
              hideOverlap: true,
            },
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
          series: this.data.dataSource.series
        })
      },
    }
   }
</script>

<style lang="scss" scoped>
  .barChart-container {
    width: 100%;
    height: 100%;
  }
</style>