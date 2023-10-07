<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="this.settingData.frequency"
      @beep="repaitChart"></hite-beeper>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'pieChart',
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
        widgetService.queryWidgetByName('resource', {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            let sum = 0
            this.form.forEach(item => sum += item.count)
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            this.options = {
              title: {
                show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
                subtext: '个',
                subtextStyle: {
                },
                padding: [5, 15],
                top: 23
              },
              toolbox: {
                show: false
              },
              legend: {
                type: 'scroll',
                padding: [5, 50],
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                textStyle: {
                  color: []
                },
                top: 30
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
                        text: '资源总数',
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
                  return params.name + '：' + params.value + '(' + (sum != 0? (100 * params.value / sum).toFixed(2): 0) + '%)'
                },
              },           
              series: [
              {
                  type: 'pie',
                  center: ['50%', '50%'],
                  radius: ['30%', '50%'],
                  data: this.form.map(item => ({value: item.count, name: item.label})),
                  emphasis: {
                    itemStyle: {
                      shadowBlur: 10,
                      shadowOffsetX: 0,
                      shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                  },
                  label: {
                    position: 'inside',
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                    formatter(params) {
                      return params.value != 0? params.value: ''
                    },
                    show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  }
                }
              ]
            }
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$message.error(res.message);
          }
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName(this.settingData.name, {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            let sum = 0
            this.form.forEach(item => sum += item.count)
            this.options.graphic.children[0].style.text = sum
            this.options.tooltip = {
              formatter(params) {
                return params.name + '：' + params.value + '(' + (sum != 0? (100 * params.value / sum).toFixed(2): 0) + '%)'
              }
            }
            this.options.series[0] && (this.options.series[0].data = this.form.map(item => ({value: item.count, name: item.label})))
            this.myChart.setOption(this.options, true)
          } else {
            this.$message.error(res.message);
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