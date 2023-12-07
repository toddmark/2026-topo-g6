<template>
  <div class="pieChart-container">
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
    name: 'pieChart',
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
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                textStyle: {
                  color: this.$$theme == 'dark'? "#FFFFFF": "#262626"
                }
              },
              tooltip: {
                formatter(params) {
                  if(params == null) {
                    return ''
                  }
                  return params.name + '：' + params.value
                },
              },           
              series: [
              {
                  type: 'pie',
                  center: ['50%', '50%'],
                  radius: ['30%', '50%'],
                  data: this.form.map(item => ({value: item.value, name: item.label})),
                  label: {
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                    formatter(params) {
                      return params.value != 0? params.value: ''
                    },
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  },
                  itemStyle: {
                    borderColor: this.$$theme == 'dark'? "#1E2128": "#F9F9F9",
                    borderWidth: 1
                  },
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
            this.options.series[0] && (this.options.series[0].data = this.form.map(item => ({value: item.value, name: item.label})))
            this.myChart.setOption(this.options, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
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
  .pieChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>