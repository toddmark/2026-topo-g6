<template>
  <div class="pieChart-container">
    <div :id="'main' + index" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'pieChart',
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
          tooltip: this.data.dataSource.tooltip,
          series: [
          {
              type: 'pie',
              radius: '50%',
              data: this.data.dataSource.series,
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
              }
            }
          ]
        })
      }
    }
   }
</script>

<style lang="scss" scoped>
  .pieChart-container {
    width: 100%;
    height: 100%;
  }
</style>