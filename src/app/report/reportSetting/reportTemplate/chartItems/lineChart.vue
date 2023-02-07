<template>
  <div class="lineChart-container">
    <div :id="'main' + index" style="width: 100%;" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'lineChart',
    props: ['index', 'chartHeight', 'chartWidth'],
    data() {
      return {
        myChart: null,
        data: {
          dataSource: {
            name: 'SERIES 1',
            series: [{
              name: 'JDBC',
              value: '1'
            }, {
              name: 'RESTFul',
              value: '1'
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
          },
          yAxis: {
            type: 'value'
          },
          series: [
            {
              name: this.data.dataSource.name,
              data: this.data.dataSource.series,
              type: 'line'
            }
          ]
        })
      }
    }
   }
</script>

<style lang="scss" scoped>
  .lineChart-container {
    width: 100%;
    height: 100%;
  }
</style>