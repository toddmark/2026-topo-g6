<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   export default {
    name: 'lineChart',
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        myChart: null,
        form: [
          {
            "children": [],
            "count": 0,
            "label": "路由器",
            "name": "Router"
          },
          {
            "children": [],
            "count": 3,
            "label": "三层交换机",
            "name": "Switch3"
          },
          {
            "children": [],
            "count": 2,
            "label": "二层交换机",
            "name": "Switch2"
          }
        ],
        options: null,
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', this.resize)
    },
    methods: {
      init() {
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        this.options = {
          title: {
            show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
            subtext: '单位：个',
            subtextStyle: {
            },
            padding: [5, 15],
          },
          toolbox: {
            show: false
          },
          legend: {
            type: 'scroll',
            padding: [5, 50],
            show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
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
          axisPointer: {
            show: true
          },
          xAxis: {
            type: 'category',
            data: this.form.map(item => item.label),
            axisLabel: {
              hideOverlap: true,
            },
            axisLine: {
              show: false
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              show: true,
              formatter: function (value) {
                if(parseFloat(value).toString() === "NaN") {
                  return value
                }
                return Math.floor(100 * parseFloat(value)) / 100
              }
            }
          },
          series: {
            type: 'line',
            label: {
              show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
            },
            data: this.form.map(item => item.count)
          }
        }
        this.myChart.setOption(this.options, true)
      },
      resize() {
        this.$nextTick(() => {
          this.myChart && this.myChart.resize()
        })
      }
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
    }
   }
</script>

<style lang="scss" scoped>
  .lineChart-container {
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>