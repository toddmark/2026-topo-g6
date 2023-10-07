<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';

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
        levelEnumOptions: {},
        leverColor: {'1':'#44B2FF', '2':'#F2EB40', '3':'#F88240', '4':'#AC2DE9', '5':'#F84040'},
        theme: 'dark'
      }
    },
    mounted() {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      dictionaryCache['monitor_detector_level'].options.forEach(op => {
        this.levelEnumOptions['' + op.value] = op.label
      })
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
        this.form = {
          "1": 1,
          "2": 1,
          "3": 2,
          "4": 1,
          "5": 1,
          "config": null
        }
        this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        const levelArr = JSON.parse(JSON.stringify(this.settingData.alarmLevel)).sort((a,b)=>{return b-a})
        let sum = 0
        levelArr.forEach(l => sum += this.form[l])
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
                    text: '全部告警总数',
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
              // data: this.form.map(item => ({value: item.count, name: item.label})),
              data: levelArr.map(l => ({
                value: this.form[l], 
                name: this.levelEnumOptions[l],
                itemStyle: {
                  color: this.leverColor[l]
                }
              })),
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
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>