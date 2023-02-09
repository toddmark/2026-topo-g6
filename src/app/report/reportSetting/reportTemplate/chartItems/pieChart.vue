<template>
  <div class="pieChart-container">
    <div :id="'main' + index" style="width: 100%;" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'pieChart',
    props: ['index', 'chartHeight', 'chartWidth'],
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
        this.myChart.setOption({
          title: {
            text: 'pie'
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
          series: [
          {
              name: 'Access From',
              type: 'pie',
              radius: '50%',
              data: [
                { value: 1048, name: 'Search Engine' },
                { value: 735, name: 'Direct' },
                { value: 580, name: 'Email' },
                { value: 484, name: 'Union Ads' },
                { value: 300, name: 'Video Ads' }
              ],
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