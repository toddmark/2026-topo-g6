<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="init"></hite-beeper>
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
    name: 'pieChart',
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
          if(res.status == 200) {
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
            let sum = 0
            this.form.forEach(item => sum += item.count)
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
              graphic: {
                  type:"group",
                  left:"center",
                  top:"center",
                  children: [
                    { // 图形中间文字
                      type:"text",
                      left:"center",
                      top:"bottom",
                      style:{
                        text: sum,
                        lineHeight: 32,
                        fontSize: 32,
                        fontWeight: 600,
                        fill: this.$$theme === 'dark'? 'rgba(255, 255, 255, 1)': 'rgba(38, 38, 38, 1)',
                        textVerticalAlign: 'bottom',
                      }
                    },
                    { // 图形中间文字
                      type:"text",
                      left:"center",
                      top:"top",
                      style:{
                        text: '资源总数',
                        lineHeight: 20,
                        fontSize: 14,
                        fontWeight: 400,
                        fill: this.$$theme === 'dark'? 'rgba(255, 255, 255, 0.8)': 'rgba(38, 38, 38, 0.8)',
                        textVerticalAlign: 'top',
                      }
                    }
                  ]
              },
              tooltip: {
                className: 'port-detail-tooltip',
                formatter(param) {
                  if (param == null) {
                    return ''
                  }
                  return `
                    ${param.data.data.label}<br/>
                    资源数量: ${param.data.data.count}<br/>
                    在线数量: ${param.data.data.workingState}<br/>
                    离线数量: ${param.data.data.offline}<br/>
                    未知数量: ${param.data.data.unknown}<br/>
                    在线率: ${param.data.data.count === 0 ? '--': (parseInt(param.data.data.workingState * 10000 / param.data.data.count) / 100 + '%')}<br/>
                  `
                },
              },
              series: [
              {
                  type: 'pie',
                  center: ['50%', '50%'],
                  radius: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1? ['48%', '70%']:['48%', '80%'],
                  data: this.form.map(item => ({value: item.count, name: item.label, data: item})),
                  top: 15,
                  bottom: 15,
                  label: {
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                    color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                    formatter(param) {
                      if (param == null) {
                        return ''
                      }
                      return param.data.data.label+ ':' + param.data.data.count + '(在线率:'+ (param.data.data.count === 0 ? '--': (parseInt(param.data.data.workingState * 10000 / param.data.data.count) / 100 +'%)'))
                    },
                  }
                }
              ]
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
  .pieChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    position: relative;
  }
</style>
