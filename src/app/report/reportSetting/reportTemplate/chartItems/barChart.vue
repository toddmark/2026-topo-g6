<template>
  <div class="barChart-container">
    <div :id="'main' + index" style="width: 100%;" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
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
              text: 'bar'
            },
            xAxis: [1, 2],
            series: [{
              type: 'bar',
              name: '小明',
              data: [30, 15]
            }, {
              type: 'bar',
              name: '小黄',
              data: [20, 50]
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
        this.myChart = echarts.init(document.getElementById('main' + this.index))
        this.myChart.setOption({
          title: this.data.dataSource.title,
          toolbox: {
            show: false
          },
          legend: {
            show: true
          },
          grid: {
            top: 60,
            left: 0,
            right: 0,
            bottom: 20,
            containLabel: true
          },
          axisPointer: {
            show: true
          },
          xAxis: {
            type: 'category',
            data: this.data.dataSource.xAxis
          },
          yAxis: {
            type: 'value'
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