<template>
  <div class="barChart-container">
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
    name: 'barChart',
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
        colInfo: null,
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
        widgetService.queryWidgetByName.call(this, 'link_topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          linkIds: this.settingData.linkIds,
          showItems: { [this.settingData.showItemsStr.split('.')[0]]: this.settingData.showItemsStr.split('.')[1]},
          topN: this.settingData.topN,
          orderItem: this.settingData.showItemsStr.split('.')[0] + '#' + this.settingData.showItemsStr.split('.')[1],
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.colInfo = res.data[0].extraColumn != null? res.data[0].extraColumn[0]: null
            if(!this.colInfo) {
              this.showNoData = true
              return
            }
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            this.form = res.data[0].linkData != null && res.data[0].linkData.length > 0? res.data[0].linkData: null
            if(!this.form) {
              this.showNoData = true
              return
            }
            const seriesData = this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
              const extra = data.extraList.find(e => e.name == this.colInfo.name)
              return {
                name: data.linkName,
                value: [data.linkName, extra.value],
                itemStyle: {
                  color: '#2F8FFF'
                },
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  show: extra.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                }
              }
            })
            if(!seriesData || seriesData.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false        
            const series = [{
              type: 'bar',
              data: seriesData
            }]
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: this.colInfo.unit,
                subtextStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                },
              },
              tooltip: {
                formatter(params) {
                  if(params == null) {
                    return ''
                  }
                  if(params.value != null) {
                    return params.marker + params.name + ':' + params.value[1]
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
                right: 20,
                bottom: 20,
              },
              xAxis: {
                type: 'category',
                // data: this.form.map(item => item.resourceLabel),
                data: this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
                  return data.linkName
                }),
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
                },
              },
              yAxis: {
                type: 'value',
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
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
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
      repaitChart() {
        return widgetService.queryWidgetByName.call(this, 'link_topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          linkIds: this.settingData.linkIds,
          showItems: { [this.settingData.showItemsStr.split('.')[0]]: this.settingData.showItemsStr.split('.')[1]},
          topN: this.settingData.topN,
          orderItem: this.settingData.showItemsStr.split('.')[0] + '#' + this.settingData.showItemsStr.split('.')[1],
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.colInfo = res.data[0].extraColumn != null? res.data[0].extraColumn[0]: null
            if(!this.colInfo) {
              this.showNoData = true
              return
            }
            this.form = res.data[0].linkData != null && res.data[0].linkData.length > 0? res.data[0].linkData: null
            if(!this.form) {
              this.showNoData = true
              return
            }
            const seriesData = this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
              const extra = data.extraList.find(e => e.name == this.colInfo.name)
              return {
                name: data.linkName,
                value: [data.linkName, extra.value],
                itemStyle: {
                  color: '#2F8FFF'
                },
                label: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                  show: extra.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                }
              }
            })
            if(!seriesData || seriesData.length == 0) {
              this.showNoData = true
              return
            }
            this.showNoData = false
            const series = [{
              type: 'bar',
              data: seriesData
            }]
            this.options.title.subtext = this.colInfo.unit
            this.options.xAxis.data = this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
              return data.linkName
            })
            this.options.series = series
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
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
  }
</style>