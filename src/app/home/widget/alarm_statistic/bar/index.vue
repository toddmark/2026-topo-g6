<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';

   export default {
    name: 'barChart',
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        myChart: null,
        form: null,
        options: null,
        levelEnumOptions: {},
        leverColor: {'1':'#44B2FF', '2':'#F2EB40', '3':'#F88240', '4':'#AC2DE9', '5':'#F84040'},
        theme: 'dark'
      }
    },
    mounted() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      dictionaryCache['monitor_detector_level'].options.forEach(op => {
        this.levelEnumOptions['' + op.value] = op.label
      })
      this.init()
      window.addEventListener('resize', this.resize)
      this.theme = window.localStorage.getItem('theme') || 'dark'
      const _this = this
      window.addEventListener("setItemEvent",function(e){
        if(e.key === "theme"){
          _this.theme = e.newValue
        }
      })
    },
    methods: {
      init() {
        this.form = {
          "1": 1,
          "2": 1,
          "3": 2,
          "4": 1,
          "5": 1,
          "config": null
        }
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        const series = []
        const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
        levelArr.forEach(l => {
          series.push({
            type: 'bar',
            name: this.levelEnumOptions[l],
            barMaxWidth: 100,
            data: [{
              value: [this.levelEnumOptions[l], this.form[l]], 
            }],
            label: {
              show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
              align: 'center',
              position: 'top'
            },
            itemStyle: {
              color: this.leverColor[l]
            }
          })

        })
        this.options = {
          title: {
            show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
            subtext: '个',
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
            }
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
            data: levelArr.map(l => this.levelEnumOptions[l]),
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
          series: series
        }
        console.log('this.options:', this.options);
        this.myChart.setOption(this.options, true)
      },
      resize() {
        this.$nextTick(() => {
          this.myChart && this.myChart.resize()
        })
      },
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
    }
  }
</script>

<style lang="scss" scoped>
  .barChart-container {
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>