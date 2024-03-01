<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <no-data v-show="showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import noData from "@/app/home/components/no-data"

   export default {
    name: 'pieChart',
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
        theme: 'dark',
        showNoData: false
      }
    },
    mounted() {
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
        widgetService.queryWidgetByName.call(this, 'resource', {
          resource: this.settingData.resource,
          properties: this.settingData.propertiesArr.join(',')
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            if(!this.form) {
              this.showNoData = true
              return
            }
            if(!this.settingData.propertiesArr || this.settingData.propertiesArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            const count = this.settingData.propertiesArr.length
            const series = []
            this.settingData.propertiesArr.forEach((prop, index) => {
              let seriesData = null
              if(prop == 'resource') {
                seriesData = this.form.filter(d => d.count != null && d.count != '' && d.count != 0).map((item, index) => ({
                  value: item.count,
                  name: item.label
                }))
              } else if(prop == 'workingState') {
                seriesData = this.form.filter(d => d.workingState != null && d.workingState != '' && d.workingState != 0).map((item, index) => ({
                  value: item.workingState,
                  name: item.label
                }))
              } else {
                seriesData = this.form.filter(d => d.alarm != null && d.alarm != '' && d.alarm != 0).map((item, index) => ({
                  value: item.alarm,
                  name: item.label
                }))
              }
              let radius = []
              if(index == 0) {
                if(count == 1) {
                  radius = ['0%', '60%']
                } else if(count == 2) {
                  radius = ['0%', '30%']
                } else {
                  radius = ['0%', '24%']
                }
              } else if(index == 1) {
                if(count == 2) {
                  radius = ['40%', '60%']
                } else {
                  radius = ['28%', '42%']
                }
              } else {
                radius = ['46%', '60%']
              }
              series.push({
                type: 'pie',
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                radius: radius,
                data: seriesData,
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  position: 'inside',
                  formatter(params) {
                    return params.value != 0? params.value: ''
                  },
                },
                itemStyle: {
                  borderColor: this.$$theme == 'dark'? "#1E2128": "#F9F9F9",
                  borderWidth: 1
                },
              })
            })
            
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
                formatter(params) {
                  if(params == null) {
                    return ''
                  }
                  return params.marker + params.name + '-' + params.seriesName + '：' + params.value + '(' + params.percent + '%)'
                },
              },   
              series: series,
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName.call(this, 'resource', {
          resource: this.settingData.resource,
          properties: this.settingData.propertiesArr.join(',')
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            if(!this.form) {
              this.showNoData = true
              return
            }
            if(!this.settingData.propertiesArr || this.settingData.propertiesArr.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            const count = this.settingData.propertiesArr.length
            const series = []
            this.settingData.propertiesArr.forEach((prop, index) => {
              let seriesData = null
              if(prop == 'resource') {
                seriesData = this.form.filter(d => d.count != null && d.count != '' && d.count != 0).map((item, index) => ({
                  value: item.count,
                  name: item.label
                }))
              } else if(prop == 'workingState') {
                seriesData = this.form.filter(d => d.workingState != null && d.workingState != '' && d.workingState != 0).map((item, index) => ({
                  value: item.workingState,
                  name: item.label
                }))
              } else {
                seriesData = this.form.filter(d => d.alarm != null && d.alarm != '' && d.alarm != 0).map((item, index) => ({
                  value: item.alarm,
                  name: item.label
                }))
              }
              let radius = []
              if(index == 0) {
                if(count == 1) {
                  radius = ['0%', '62%']
                } else if(count == 2) {
                  radius = ['0%', '30%']
                } else {
                  radius = ['0%', '16%']
                }
              } else if(index == 1) {
                if(count == 2) {
                  radius = ['32%', '62%']
                } else {
                  radius = ['18%', '34%']
                }
              } else {
                radius = ['36%', '62%']
              }
              series.push({
                type: 'pie',
                name: prop == 'resource'? '资源数量': prop == 'workingState'? '在线数量': '告警数量',
                radius: radius,
                data: seriesData,
                label: {
                  show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  position: 'inside',
                  formatter(params) {
                    return params.value != 0? params.value: ''
                  },
                },
                itemStyle: {
                  borderColor: this.$$theme == 'dark'? "#1E2128": "#F9F9F9",
                  borderWidth: 1
                },
              })
            })

            this.options.series = series
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      }
    }
  }
</script>

<style lang="scss" scoped>
  .pieChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>