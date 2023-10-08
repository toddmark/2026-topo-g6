<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import utils from '@/utils/utils.js'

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
        form: null,
        options: null,
        beginTime: null,
        endTime: null,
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
          _this.init()
        }
      })
    },
    methods: {
      init() {
        this.getTimeRangeTime(this.settingData)
        this.form = {
            "1": [
                {
                    "time": 1695625802215,
                    "value": 0
                },
                {
                    "time": 1695693378000,
                    "value": 1
                },
                {
                    "time": 1695696445000,
                    "value": 2
                },
                {
                    "time": 1695711447000,
                    "value": 1
                },
                {
                    "time": 1695712202215,
                    "value": 0
                }
            ],
            "2": [
                {
                    "time": 1695625802215,
                    "value": 0
                },
                {
                    "time": 1695693378000,
                    "value": 1
                },
                {
                    "time": 1695712202215,
                    "value": 0
                }
            ],
            "3": [
                {
                    "time": 1695625802215,
                    "value": 0
                },
                {
                    "time": 1695693378000,
                    "value": 2
                },
                {
                    "time": 1695693382000,
                    "value": 3
                },
                {
                    "time": 1695694118000,
                    "value": 4
                },
                {
                    "time": 1695696664000,
                    "value": 5
                },
                {
                    "time": 1695711449000,
                    "value": 4
                },
                {
                    "time": 1695712202215,
                    "value": 0
                }
            ],
            "4": [
                {
                    "time": 1695625802215,
                    "value": 0
                },
                {
                    "time": 1695693977000,
                    "value": 1
                },
                {
                    "time": 1695712202215,
                    "value": 0
                }
            ],
            "5": [
                {
                    "time": 1695625802215,
                    "value": 0
                },
                {
                    "time": 1695693382000,
                    "value": 1
                },
                {
                    "time": 1695712202215,
                    "value": 0
                }
            ],
            "config": {
                "graphProps": [
                    "showUnit",
                    "showLegend",
                    "showTag"
                ],
                "hasSetting": true,
                "name": "alarm_trend",
                "chartType": "bar",
                "dateTimeRange": null,
                "alarmLevel": [
                    "1",
                    "2",
                    "3",
                    "4",
                    "5"
                ],
                "id": 16,
                "label": "告警趋势",
                "showLabel": "1",
                "fewHours": 1,
                "frequency": 300,
                "timeRange": "1"
            }
        }
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        const series = []
        const legendData = []
        const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
        levelArr.forEach(l => {
          series.push({
            type: 'line',
            name: this.levelEnumOptions[l],
            symbolSize:0,
            smooth: true,
            data: this.form[l].map(d => [d.time, d.value]),
            label: {
              show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
            },
            itemStyle: {
              color: this.leverColor[l]
            }
          })
          legendData.push({
            name: this.levelEnumOptions[l],
            // 强制设置图形为圆。
            icon: 'circle',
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
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              label: {
                backgroundColor: '#6a7985'
              }
            },
            formatter: function(params) {
              let str = utils.timestampToString(params[0].data[0], 'MM-dd HH:mm') + "<br />";
              params.forEach((item) => {
                str +=
                  '<span style="display:inline-block;margin-right:5px;border-radius:50%;width:10px;height:10px;left:5px;background-color:'+item.color+'"></span>' + item.seriesName + " : " + item.data[1] + (item.data[2] != null? item.data[2]: '') + "<br />";
              });
              return str;
            }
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
            data: legendData
          },
          dataZoom: [{
            type: 'slider',
            orient: 'horizontal',
            bottom: 40,
            xAxisIndex: 0,
          }],
          grid: {
            top: 48,
            left: 20,
            right: 20,
            bottom: 80,
            containLabel: true
          },
          xAxis: {
            type: 'time',
            boundaryGap: false,
            min: 1695625802215,
            max: 1695712202215,
            axisLabel: {
              hideOverlap: true,
              // formatter: '{MM}-{dd} {hh}:{mm}'
              formatter: function (value, index) {
                  return utils.timestampToString(value, 'MM-dd HH:mm')
              }
            },
            axisLine: {
              show: true,
              color: ['#777777']
            },
            splitLine: {
              show: true,
              color: ['#DEDEDE'] ,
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
        this.myChart.setOption(this.options, true)
      },
      getTimeRangeTime(settingData) {
        if(settingData.timeRange === '1') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '3') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*3
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '7') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*7
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '30') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*30
          this.endTime = times.getTime()
        } else if(settingData.timeRange === 'custom') {
          this.beginTime = new Date(settingData.dateTimeRange[0]).getTime()
          this.endTime = new Date(settingData.dateTimeRange[1]).getTime()
        } else if(settingData.timeRange === 'few') {
          const times = new Date()
          this.beginTime = times.getTime() - 3600000 * settingData.fewHours
          this.endTime = times.getTime()
        }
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
