<template>
  <div class="lineChart-container">
    <div id="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'lineChart',
    data() {
      return {
        myChart: null,
        data: {
          dataSource: {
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
              show: false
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
              data: ['小明', '小黄'],
              axisLine: {
                show: false
              }
            },
            yAxis: {
              type: 'value'
            },
            series: {
              type: 'line',
              data: [30, 20]
            }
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
        this.myChart = echarts.init(document.getElementById('chart'))
        this.myChart.setOption({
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
              show: false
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
              data: ['小明', '小黄'],
              axisLine: {
                show: false
              }
            },
            yAxis: {
              type: 'value'
            },
            series: {
              type: 'line',
              data: [30, 20]
            }
        })
      }
    }
   }
</script>

<style lang="scss" scoped>
  .lineChart-container {
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: #fff;
  }
</style>