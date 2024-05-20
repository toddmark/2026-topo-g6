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

export default {
  name: 'barChart',
  mixins: [onThemeChanged],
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
      showNoData: false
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
      widgetService.queryWidgetByName.call(this, 'resource', {
        resource: this.settingData.resource,
        properties: "resource,workingState,offline,unknown"
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data
          if (!this.$refs.chart) {
            return
          }
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          this.showNoData = false
          if (this.myChart == null || this.myChart.isDisposed()) {
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
          }
          const series = [
            {
              type: 'bar',
              name: '在线数量',
              stack: 'total',
              itemStyle: {
                color: '#339F28'
              },
              data: this.form.map(item => ({
                value: [item.label, item.workingState, item],
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.workingState != null && item.workingState > 0,
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  position: 'inside',
                  formatter(param) {
                    if (param == null) {
                      return ''
                    }
                    return param.value[1]
                  },
                }
              })),
            },
            {
              type: 'bar',
              name: '离线数量',
              stack: 'total',
              itemStyle: {
                color: '#EC3F3F'
              },
              data: this.form.map(item => ({
                value: [item.label, item.offline, item],
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.offline != null && item.offline > 0,
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  position: 'inside',
                  formatter(param) {
                    if (param == null) {
                      return ''
                    }
                    return param.value[1]
                  },
                }
              })),
            },
            {
              type: 'bar',
              name: '未知数量',
              stack: 'total',
              itemStyle: {
                color: '#D9D9D9'
              },
              data: this.form.map(item => ({
                value: [item.label, item.unknown, item],
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1 && item.unknown != null && item.unknown > 0,
                  color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                  position: 'inside',
                  formatter(param) {
                    if (param == null) {
                      return ''
                    }
                    return param.value[1]
                  },
                }
              })),
            },

          ]
          this.options = {
            toolbox: {
              show: false
            },
            legend: {
              type: 'scroll',
              show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
              pageTextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
              },
            },
            grid: {
              top: 50,
              left: 20,
              right: 20,
              bottom: 20,
            },
            tooltip: {
              className: 'port-detail-tooltip',
              formatter(param) {
                if (param == null) {
                  return ''
                }
                return `
                  ${param.data.value[0]}<br/>
                  资源数量: ${param.data.value[2].count}<br/>
                  在线数量: ${param.data.value[2].workingState}<br/>
                  离线数量: ${param.data.value[2].offline}<br/>
                  未知数量: ${param.data.value[2].unknown}<br/>
                  在线率: ${param.data.value[2].count === 0 ? '--': (parseInt(param.data.value[2].workingState * 10000 / param.data.value[2].count) / 100 + '%')}<br/>
                `
              },
            },
            xAxis: {
              type: 'category',
              data: this.form.map(item => item.label),
              axisLabel: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
            },
            yAxis: {
              type: 'value',
              minInterval: 1,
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
                formatter: function (value) {
                  if (parseFloat(value).toString() === "NaN") {
                    return value
                  }
                  return Math.floor(100 * parseFloat(value)) / 100
                }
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
