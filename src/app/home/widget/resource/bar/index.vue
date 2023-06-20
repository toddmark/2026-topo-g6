<template>
  <div class="barChart-container">
    <div id="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'barChart',
    data() {
      return {
        myChart: null,
        colorArray: [
          '#2F8FFF',
          '#7DD5A9',
          '#3DB8BF',
          '#616F8F',
          '#F4CB5E',
          '#6C5FF0',
          '#D2CEF9',
          '#83C6E8',
          '#D8EDF8',
          '#8C61B4',
          '#A1A8E8',
          '#607FA7',
          '#FBA44F',
          '#D46965',
          '#8BB9B6',
          '#72A461',
          '#F5E33F',
          '#AB83A4',
          '#82CDA2',
          '#617BD6'
        ],
        data: {
          dataSource: {
            title: {
              text: 'bar'
            },
            xAxis: ['小明', '小黄'],
            series: [{
              type: 'bar',
              data: [
                {
                  value: 30,
                  itemStyle: {
                    color: '#2F8FFF'
                  }
                },
                {
                  value: 40,
                  itemStyle: {
                    color: '#7DD5A9'
                  }
                }
              ]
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
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: #fff;
  }
</style>