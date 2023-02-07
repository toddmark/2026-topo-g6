<template>
  <div class="barChart-container">
    <div :id="'main' + index" style="width: 100%;" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'barChart',
    props: ['data', 'index', 'chartHeight', 'chartWidth'],
    data() {
      return {
        myChart: null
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
        console.log('this.data.dataSource:', this.data.dataSource);
        this.myChart.setOption({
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
            bottom: 80,
            containLabel: true
          },
          axisPointer: {
            show: true
          },
          xAxis: {
            type: 'category'
          },
          yAxis: {
            type: 'value'
          },
          series: [
            {
              name: this.data.dataSource.name,
              data: this.data.dataSource.series,
              type: 'bar'
            }
          ]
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