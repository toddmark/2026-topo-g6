<template>
  <div class="pieChart-container">
    <div ref="chart" :style="'height:'+ chartHeight + 'px; width:' + chartWidth + 'px'"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'pieChart',
    props: ['data', 'chartHeight', 'chartWidth'],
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
      const _this = this
      window.addEventListener("setItemEvent",function(e){
        if(e.key === "theme"){
          _this.$nextTick(() => {
            _this.init()
          })
        }
      })
    },
    methods: {
      init() {
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        if(!this.data.dataSource) {
          return
        }
        this.myChart.setOption({
          title: this.data.dataSource.title,
          toolbox: {
            show: false
          },
          legend: {
            show: this.data.chartLegend,
            top: this.data.chartLegendPosition == 'Top'? (this.data.dataSource.title.show? 30: 0): 'middle',
            bottom: this.data.chartLegendPosition == 'Bottom'? 10: 'middle',
            left: this.data.chartLegendPosition == 'Left' || this.data.chartLegendPosition == 'Right'? this.data.chartLegendPosition.toLowerCase(): 'center',
            type: 'scroll',
            textStyle: {
              color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
            },
          },
          grid: {
            top: this.data.dataSource.title.show? 70: 40,
            left: 20,
            right: 20,
            bottom: 20,
          },
          tooltip: this.data.dataSource.tooltip,
          series: [
            {
              type: 'pie',
              radius: '50%',
              data: this.data.dataSource.series,
              label: {
                color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                formatter: params => {
                  if(params == null) {
                    return ''
                  }
                  return params.name + ':' + params.data.label.labelName  + '(' +params.percent + '%)'
                }
              },
            },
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