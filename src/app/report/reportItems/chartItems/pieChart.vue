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
      myChart: null,
      resizeHandler: () => {
        this.$nextTick(() => {
          this.myChart.resize()
        })
      },
      setItemEventHandler: () => {
        this.$nextTick(() => {
          this.init()
        })
      }
    }
  },
  mounted() {
    this.init()
    window.addEventListener('resize', this.resizeHandler)
    window.addEventListener("themeChange", this.setItemEventHandler)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    window.removeEventListener("themeChange", this.setItemEventHandler)
    if (this.myChart) {
      this.myChart.dispose()
      this.myChart = null
    }
  },
  methods: {
    init() {
      this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
      if (!this.data.dataSource) {
        return
      }
      let gridTop = 15
      let gridBottom = 10
      if (this.data.chartLegend) { //显示图例
        if (this.data.chartLegendPosition == "Top") {
          if (this.data.dataSource.title.show) { // 显示标题
            gridTop = 60
            gridBottom = 10
          } else { //不显示标题
            gridTop = 30
            gridBottom = 10
          }
        } else if (this.data.chartLegendPosition == "Bottom") {
          if (this.data.dataSource.title.show) { // 显示标题
            gridTop = 30
            gridBottom = 30
          } else { //不显示标题
            gridTop = 15
            gridBottom = 30
          }
        }
      } else { //不显示图例
        if (this.data.dataSource.title.show) { // 显示标题
          gridTop = 30
          gridBottom = 10
        } else { //不显示标题
          gridTop = 15
          gridBottom = 10
        }
      }
      this.myChart.setOption({
        title: this.data.dataSource.title,
        toolbox: {
          show: false
        },
        legend: {
          show: this.data.chartLegend,
          top: this.data.chartLegendPosition == 'Top' ? (this.data.dataSource.title.show ? 30 : 0) : 'auto',
          bottom: this.data.chartLegendPosition == 'Bottom' ? 5 : 'auto',
          left: this.data.chartLegendPosition == 'Left' || this.data.chartLegendPosition == 'Right' ? this.data.chartLegendPosition.toLowerCase() : 'center',
          type: 'scroll',
          pageTextStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          textStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
          },
        },
        grid: {
          top: gridTop,
          left: 20,
          right: 20,
          bottom: gridBottom,
        },
        tooltip: this.data.dataSource.tooltip,
        series: [
          {
            type: 'pie',
            radius: '50%',
            data: this.data.dataSource.series,
            label: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              formatter: params => {
                if (params == null) {
                  return ''
                }
                return params.name + ':' + params.data.label.labelName + '(' + params.percent + '%)'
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
