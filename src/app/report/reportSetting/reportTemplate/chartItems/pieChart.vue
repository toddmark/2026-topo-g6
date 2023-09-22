<template>
  <div class="pieChart-container">
    <div :id="'main' + index" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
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
        this.myChart = echarts.init(document.getElementById('main' + this.index), 'hiteTheme')
        this.myChart.setOption({
          title: {
            text: 'CPU使用率'
          },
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
          tooltip: {
            trigger: 'item',
            formatter: params => {
              return params.name + ':' + params.data.label.labelName  + '(' +params.percent + '%)'
            }
          },
          series: [
          {
              type: 'pie',
              radius: '50%',
              data: [
                { 
                  label: {
                    labelName: '40',
                    formatter: () => {
                      return '192.168.1.1'
                    }
                  },
                  name: '192.168.1.1',
                  value: '40'
                },
                { 
                  label: {
                    labelName: '60',
                    formatter: () => {
                      return '192.168.1.2'
                    }
                  },
                  name: '192.168.1.2',
                  value: '60'
                },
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