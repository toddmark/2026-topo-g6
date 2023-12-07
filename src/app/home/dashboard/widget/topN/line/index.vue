<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'lineChart',
    components: {
      errNotice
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
        unit: '',
        isBeeper: false,
        theme: 'dark'
      }
    },
    mounted() {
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
        widgetService.queryWidgetByName('topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem,
          topN: this.settingData.topN,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0].list != null? res.data[0].list: []
            this.unit = res.data[0].unit
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: this.unit,
                subtextStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
              },
              tooltip: {
                show: true,
                trigger: 'axis',
                formatter(params) {
                  if(params == null || params.length == 0) {
                    return ''
                  }
                  let str = ''
                  params.forEach(param => {
                    str += param.marker + param.name + " : " + param.value[1] + "<br />";
                  })
                  return str;
                }
              },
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
              grid: {
                top: 60,
                left: 20,
                right: 20,
                bottom: 20,
              },
              xAxis: {
                type: 'category',
                data: this.form.map(item => item.label),
                axisLine: {
                  "lineStyle": {
                    "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
                  }
                },
                axisLabel: {
                  rotate: 50,
                  width: 70,
                  overflow: 'truncate',
                  ellipsis: '...',
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                }
              },
              yAxis: {
                type: 'value',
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
                  // formatter: function (value) {
                  //   if(parseFloat(value).toString() === "NaN") {
                  //     return value
                  //   }
                  //   return Math.floor(100 * parseFloat(value)) / 100
                  // }
                }
              },
              series: {
                type: 'line',
                symbolSize: 4,
                areaStyle: {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [{
                        offset: 0, color: this.toColorRgba('#2F8FFF', 0.3) // 0% 处的颜色
                    }, {
                        offset: 1, color: this.toColorRgba('#2F8FFF', 0) // 100% 处的颜色
                    }],
                    global: false // 缺省为 false
                  }
                },
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
                itemStyle: {
                  color: '#2F8FFF'
                },
                data: this.form.map(im => ({
                  value: [im.label, im.value],
                  label: {
                    show: im.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  }
                }))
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
        return widgetService.queryWidgetByName('topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem,
          topN: this.settingData.topN,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0].list != null? res.data[0].list: []
            this.unit = res.data[0].unit
            this.options.title.subtext = this.unit
            this.options.xAxis.data = this.form.map(item => item.label)
            this.options.series.data = this.form.map(im => ({
              value: [im.label, im.value],
              label: {
                show: im.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
              }
            }))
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
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>