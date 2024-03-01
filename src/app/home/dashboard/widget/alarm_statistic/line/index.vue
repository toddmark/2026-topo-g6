<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import utils from '@/utils/utils.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import noData from "@/app/home/components/no-data"

   export default {
    name: 'lineChart',
    components: {
      errNotice,
      noData
    },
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
        isBeeper: false,
        theme: 'dark',
        showNoData: false
      }
    },
    mounted() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      dictionaryCache['monitor_detector_level'].options.forEach(op => {
        this.levelEnumOptions['' + op.value] = op.label
      })
      this.init()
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
        widgetService.queryWidgetByName.call(this, 'alarm_statistic', {
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            if(!this.form) {
              this.showNoData = true
              return
            }
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false  
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            this.options = {
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                textStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
                },
              },
              tooltip: {
                show: true,
                trigger: 'axis',
                formatter: function(params) {
                  if(params == null || params.length == 0) {
                    return ''
                  }
                  let str = ''
                  str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />";
                  params.forEach(param => {
                    str += param.marker + param.name + " : " + (param.value[1] != null? param.value[1]: '') + "<br />";
                  })
                  return str;
                }
              },
              grid: {
                top: 60,
                left: 20,
                right: 20,
                bottom: 20,
              },
              xAxis: {
                type: 'category',
                data: levelArr.map(l => this.levelEnumOptions[l]),
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                }
              },
              yAxis: {
                type: 'value',
                minInterval: 1,
                splitLine: {
                  lineStyle: {
                    color: [
                      this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                    ]
                  }
                },
                axisTick: {
                  lineStyle: {
                    color: this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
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
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                },
                lineStyle: {
                  color: '#F84040'
                },
                areaStyle: {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [{
                        offset: 0, color: this.toColorRgba('#F84040', 0.3) // 0% 处的颜色
                    }, {
                        offset: 1, color: this.toColorRgba('#F84040', 0) // 100% 处的颜色
                    }],
                    global: false // 缺省为 false
                  }
                },
                data: levelArr.map(l => [this.levelEnumOptions[l], this.form[l]])
              }
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })

      },
      repaitChart() {
        widgetService.queryWidgetByName.call(this, 'alarm_statistic', {
          alarmLevel: this.settingData.alarmLevel.join(','),
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            if(!this.form) {
              this.showNoData = true
              return
            }
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            this.options.xAxis.data = levelArr.map(l => this.levelEnumOptions[l])
            this.options.series.data = levelArr.map(l => [this.levelEnumOptions[l], this.form[l]])
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      toColorRgba(color, opacity) {
        // 16进制颜色值的正则
        const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
        // 把颜色变成小写
        let lColor = color.toLowerCase();
        if (reg.test(lColor)) {
            // 如果只有三位的值，需要转换成六位 #fff => #ffffff
            if (lColor.length == 4) {
                var colorNew = '#';
                for (var i = 1; i < 4; i += 1) {
                    colorNew += lColor.slice(i, i + 1).concat(lColor.slice(i, i + 1));
                }
                lColor = colorNew;
            }
            // 处理六位的颜色值，转为RGB格式
            var colorChange = [];
            for (var i = 1; i < 7; i += 2) {
                colorChange.push(parseInt('0x' + lColor.slice(i, i + 2)));
            }
            var rgbaStr = 'rgba(' + colorChange.join(',') + ',' + opacity + ')';
            return rgbaStr;
        } else {
            return lColor;
        }
      }
    }
   }
</script>

<style lang="scss" scoped>
  .lineChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>