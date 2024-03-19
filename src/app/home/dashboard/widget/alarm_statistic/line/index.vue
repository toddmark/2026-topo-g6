<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="init"></hite-beeper>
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
            if(!this.$refs.chart) {
              return
            }
            if(!this.form) {
              if(this.myChart) {
                this.myChart.dispose()
              }
              this.showNoData = true
              return
            }
            const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
            if(!levelArr || levelArr.length == 0) {
              if(this.myChart) {
                this.myChart.dispose()
              }
              this.showNoData = true
              return
            }
            this.showNoData = false  
            if(this.myChart == null || this.myChart.isDisposed()) {
              this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            }
            let maxValue = 0
            levelArr.forEach(l => {  
              if(maxValue < this.form[l]) {
                maxValue = this.form[l]
              }              
            })
            const seriesData = levelArr.map(l => [this.levelEnumOptions[l], this.form[l]])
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
                className: 'port-detail-tooltip',
                formatter: function(params) {
                  if(params == null || params.length == 0) {
                    return ''
                  }
                  let str = ''
                  str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />";
                  params.forEach(param => {
                    str += '<span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:#F84040;"></span>' + param.name + " : " + (param.value[1] != null? param.value[1]: '') + "<br />";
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
                interval: Math.ceil(maxValue / 5),
                splitNumber: 5,
                min: 0,
                max: Math.ceil(maxValue / 5) * 5,
                axisLine: {
                  show: true,
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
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
                symbolSize: seriesData && seriesData.length == 1? 5: 0,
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
                data: seriesData
              }
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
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