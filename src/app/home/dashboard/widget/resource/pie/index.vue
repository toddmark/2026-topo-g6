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
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', this.resize)
    },
    methods: {
      init() {
        widgetService.queryWidgetByName('resource', {resource: this.settingData.resource}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            let sum = 0
            this.form.forEach(item => sum += item.count)
            this.myChart = echarts.init(this.$refs.chart)
            this.options = {
              toolbox: {
                show: false
              },
              legend: {
                show: false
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
                        fill: 'rgba(255, 255, 255, 1)',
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
                        fill: 'rgba(255, 255, 255, 0.8)',
                      }
                    }
                  ]
              },            
              series: [
              {
                  type: 'pie',
                  center: ['50%', '50%'],
                  radius: ['30%', '50%'],
                  data: this.form.map(item => ({value: item.count, name: item.label + '：' + item.count + '(' + (sum != 0? (100 * item.count / sum).toFixed(2): 0) + '%)'})),
                  emphasis: {
                    itemStyle: {
                      shadowBlur: 10,
                      shadowOffsetX: 0,
                      shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                  },
                  label: {
                    show: this.settingData.showLegend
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
            this.options.series[0] && (this.options.series[0].data = this.form.map(item => ({value: item.count, name: item.label + '：' + item.count + '(' + (100 * item.count / sum).toFixed(2) + '%)'})))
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