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
        levelEnumOptions: {},
        leverColor: {'1':'#44B2FF', '2':'#F2EB40', '3':'#F88240', '4':'#AC2DE9', '5':'#F84040'},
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
            let sum = 0
            levelArr.forEach(l => sum += this.form[l])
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
                        height: 40,
                        lineHeight: 40,
                        fontSize: 32,
                        fontWeight: 600,
                        fill: this.theme === 'dark'? 'rgba(255, 255, 255, 1)': 'rgba(38, 38, 38, 1)',
                      }
                    },
                    { // 图形中间文字
                      type:"text",
                      left:"center",
                      top:"top",
                      style:{
                        text: '告警总数',
                        height: 26,
                        lineHeight: 26,
                        fontSize: 14,
                        fontWeight: 400,
                        fill: this.theme === 'dark'? 'rgba(255, 255, 255, 0.8)': 'rgba(38, 38, 38, 0.8)',
                      }
                    }
                  ]
              }, 
              tooltip: {
                formatter(params) {
                  if(params == null) {
                    return ''
                  }
                  return params.marker + params.name + '：' + params.value + '(' + params.percent + '%)'
                },
              },           
              series: [
              {
                  type: 'pie',
                  center: ['50%', '50%'],
                  radius: ['30%', '50%'],
                  // data: this.form.map(item => ({value: item.count, name: item.label})),
                  data: levelArr.map(l => ({
                    value: this.form[l], 
                    name: this.levelEnumOptions[l],
                    itemStyle: {
                      color: this.leverColor[l]
                    }
                  })),
                  label: {
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                    formatter(params) {
                      if(params == null) {
                        return ''
                      }
                      return params.name + '：' + params.value + '(' + params.percent + '%)'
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
            let sum = 0
            levelArr.forEach(l => sum += this.form[l])
            this.options.graphic.children[0].style.text = sum
            this.options.tooltip = {
              formatter(params) {
                return params.name + '：' + params.value + '(' + (sum != 0? (100 * params.value / sum).toFixed(2): 0) + '%)'
              }
            }
            this.options.series[0] && (this.options.series[0].data = levelArr.map(l => ({
              value: this.form[l], 
              name: this.levelEnumOptions[l],
              itemStyle: {
                color: this.leverColor[l]
              }
            })))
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