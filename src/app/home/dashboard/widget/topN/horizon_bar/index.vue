<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="init"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js"

export default {
  name: 'barChart',
  mixins: [onThemeChanged, formatTargetUnit],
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
      isBeeper: false,
      colInfo: null,
      showNoData: false,
      targetUnit: '',
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },
  methods: {
    init() {
      widgetService.queryWidgetByName.call(this, 'topN', {
        resourceClass: this.settingData.resourceClass,
        resourceIds: this.settingData.resourceIds,
        config: this.settingData,
        indicator: this.settingData.indicator,
        indicatorItem: this.settingData.indicatorItem,
        topN: this.settingData.topN,
        orderItem: this.settingData.indicatorItem,
        orderType: this.settingData.orderType,
      }).then(res => {
        if (res.status == 200) {
          this.colInfo = res.data[0].columns != null ? res.data[0].columns[0] : null
          if (!this.$refs.chart) {
            return
          }
          if (!this.colInfo) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          // 运行时长单独处理
          if((this.settingData.indicator == "system" && this.settingData.indicatorItem == 'upTime' || this.settingData.indicator == 'host_info' && this.settingData.indicatorItem == 'uptime' )) {
            this.colInfo.unit = 'ms'
          }
          this.targetUnit = this.colInfo.unit
          this.form = res.data[0].list != null ? res.data[0].list : null
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            this.targetUnit = ''
            return
          }
          let yLabelWidth = this.$refs.chart.offsetWidth  * 0.25
          if(yLabelWidth < 100) {
            yLabelWidth = 100
          } else if(yLabelWidth > 200) {
            yLabelWidth = 150
          }
          this.showNoData = false
          if (this.myChart == null || this.myChart.isDisposed()) {
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
          }
          // 运行时长单独处理
          if((this.settingData.indicator == "system" && this.settingData.indicatorItem == 'upTime' || this.settingData.indicator == 'host_info' && this.settingData.indicatorItem == 'uptime' )) {
            this.form.forEach(item => {
              item[this.colInfo.name] = item[this.colInfo.name] * 10
            })
            let minNonZero = 0
            for(let i = this.form.length -1; i >= 0; i--) {
              if(this.form[i][this.colInfo.name] && this.form[i][this.colInfo.name] > 0) {
                minNonZero = this.form[i][this.colInfo.name]
                break
              }
            }
            if(minNonZero > 0) {
              this.targetUnit = minNonZero > 86400000? '天': minNonZero > 3600000? '时': minNonZero > 60000? '分': '秒'
            }
          } else {
            let minNonZero = 0
            for(let i = this.form.length -1; i >= 0; i--) {
              if(this.form[i][this.colInfo.name] && this.form[i][this.colInfo.name] > 0) {
                minNonZero = this.form[i][this.colInfo.name]
                break
              }
            }
            if(minNonZero > 0) {
              this.targetUnit = this.__getTargetUnit(minNonZero, this.colInfo.unit, this.settingData.indicator, this.settingData.indicatorItem)
            }
          }
          const series = [{
            type: 'bar',
            data: this.form.map((item, index) => {
              const value = item[this.colInfo.name]
              return {
                name: item.resourceLabel,
                value: [item.resourceId+"", value],
                itemStyle: {
                  color: '#2F8FFF'
                },
                label: {
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  position: 'right',
                  align: 'auto',
                  show: item.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  formatter: params => {
                    if (params == null) {
                      return ''
                    }
                    // 运行时长单独处理
                    if((this.settingData.indicator == "system" && this.settingData.indicatorItem == 'upTime' || this.settingData.indicator == 'host_info' && this.settingData.indicatorItem == 'uptime' )) {
                      return this.__formatDiff(params.value[1])
                    } else { 
                      if(this.targetUnit) {
                        return this.__tFormatTargetUnit({value: params.value[1], unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicatorItem, showUnit: false})
                      } else {
                        return this.__indicatoItemFormatUnit({value: params.value[1], unit: this.colInfo.unit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicatorItem})
                      }
                    }
                  }
                }
              }
            }),
            encode: {
              x: 1,
              y: 0,
            },
          }]
          this.options = {
            title: {
              show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
              subtext: this.targetUnit,
              subtextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
            },
            tooltip: {
              className: 'port-detail-tooltip',
              formatter: params => {
                if (params == null) {
                  return ''
                }
                if (params.value != null) {
                  // 运行时长单独处理
                  if((this.settingData.indicator == "system" && this.settingData.indicatorItem == 'upTime' || this.settingData.indicator == 'host_info' && this.settingData.indicatorItem == 'uptime' )) {
                    return params.marker + params.name + ':' + this.__formatDiff(params.value[1])
                  } else {
                    if(this.targetUnit) {
                      return params.marker + params.name + ':' + this.__tFormatTargetUnit({value: params.value[1], unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicatorItem, showUnit: false})
                    } else {
                      return params.marker + params.name + ':' + this.__indicatoItemFormatUnit({value: params.value[1], unit: this.colInfo.unit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicatorItem})
                    }
                  }
                } else {
                  return params.marker + params.name
                }
              }
            },
            toolbox: {
              show: false
            },
            grid: {
              top: 40,
              left: 20,
              right: 30,
              bottom: 5,
            },
            xAxis: {
              type: 'value',
              splitLine: {
                lineStyle: {
                  color: [
                    this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                  ]
                }
              },
              axisTick: {
                lineStyle: {
                  color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                formatter: value => {
                  if (parseFloat(value).toString() === "NaN") {
                    return value
                  }
                  // 运行时长单独处理
                  if((this.settingData.indicator == "system" && this.settingData.indicatorItem == 'upTime' || this.settingData.indicator == 'host_info' && this.settingData.indicatorItem == 'uptime' )) {
                    let str = ''
                    switch(this.targetUnit) {
                      case '天':
                        str = parseInt(value * 100 / 86400000) / 100
                        break
                      case '时':
                        str = parseInt(value * 100 / 3600000) / 100
                        break
                      case '分':
                        str = parseInt(value * 100 / 60000) / 100
                        break
                      case '秒':
                        str = parseInt(value * 100 / 1000) / 100
                        break
                    }
                    return str + this.targetUnit
                  } else {
                    if(this.targetUnit) {
                      return this.__tFormatTargetUnit({value, unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicator, itemName: this.settingData.indicatorItem, showUnit: false})
                    } else {
                      return this.__indicatoItemFormatUnit({value: value, unit: this.colInfo.unit, indicatorName: this.settingData.indicator, itemName: this.settingData.indicator, itemName: this.settingData.indicatorItem})
                    }
                  }
                }
              }
            },
            yAxis: {
              type: 'category',
              data: this.form.map(item => item.resourceId).reverse(),
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                width: yLabelWidth,
                formatter: (param) => {
                  if(param == null || param === '') {
                    return ''
                  } else {
                    const item = this.form.find(item => item.resourceId == param)
                    return item? item.resourceLabel: ''
                  }
                },
                interval: 0,
                overflow: 'truncate',
                ellipsis: '...',
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              }
            },
            series: series
          }
          this.myChart.setOption(this.options, true)
          this.isBeeper = true
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })

    },
    refreshSize() {
      this.myChart && this.myChart.resize()
    },
  },
}
</script>

<style lang="scss" scoped>
.barChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;
}
</style>
