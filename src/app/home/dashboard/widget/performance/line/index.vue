<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="this.settingData.frequency"
      @beep="repaitChart"></hite-beeper>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import utils from '@/utils/utils.js'

   export default {
    name: 'lineChart',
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
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.settingData.beginTime,
          "endTime": this.settingData.endTime,
          "config": this.settingData,
          "resourceId": this.settingData.resourceId,
          "indicatorParams": this.settingData.indicatorPageSelected.map(item => ({
            "name": item.indicatorName,
            "itemName": item.itemName,
            "alias": item.alias,
            "unit": item.unit,
            "key": item.keyValue
            })
          )
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.myChart = echarts.init(this.$refs.chart)
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []
            if(this.form && this.form.length > 0 ) {
              this.form.forEach((item, index) => {
                if(item.unit === '%') {
                  leftYAxisIndexs.push(index)
                }
                legendData.push({
                  name: JSON.parse(item.config).alias,
                  // 强制设置图形为圆。
                  icon: 'circle',
                  textStyle: {
                    color: '#fff'
                  }
                })
                item.data && item.data.length > 0 && item.data.forEach(im => {
                  xAxisArr.push(im.time)
                })
              })
              if(leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
                leftYAxisIndexs.push(0)
              }
              xAxisArr = Array.from(new Set(xAxisArr))
              xAxisArr.sort()
              console.log('xAxisArr:', xAxisArr);
              yAxisOptions.push({
                type: 'value',
                name: '单位：' + this.form[leftYAxisIndexs[0]].unit,
                position: 'left',
                splitLine: {
                  show: true,
                  lineStyle: {
                    type: 'dashed'
                  },
                  color: ['#DEDEDE'] ,
                }
              })
              leftYAxisIndexs.forEach(i => {
                seriesData.push({
                  name: JSON.parse(this.form[i].config).alias,
                  type: 'line',
                  yAxisIndex: 0,
                  areaStyle: {},
                  emphasis: {
                    focus: 'series'
                  },
                  data: this.form[i].data.map(item => [item.time, item.value])
                })
              })
              if(this.form.length > leftYAxisIndexs.length) {
                this.form.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
                  yAxisOptions.push({
                    type: 'value',
                    name: '单位：' + item.unit,
                    position: 'right',
                    offset : 40 * index,
                    splitLine: {
                      show: true,
                      lineStyle: {
                        type: 'dashed'
                      },
                      color: ['#DEDEDE'] ,
                    }
                  })
                  seriesData.push({
                    name: JSON.parse(item.config).alias,
                    type: 'line',
                    yAxisIndex: index + 1,
                    areaStyle: {},
                    emphasis: {
                      focus: 'series'
                    },
                    data: item.data.map(im => [im.time, im.value])
                  })
                })
              }
            }
    
            this.options = {
              tooltip: {
                trigger: 'axis',
                axisPointer: {
                  type: 'cross',
                  label: {
                    backgroundColor: '#6a7985'
                  }
                }
              },
              legend: {
                bottom : '8',
                data: legendData
              },
              dataZoom: [{
                type: 'slider',
                orient: 'horizontal',
                bottom: 40,
                yAxisIndex: [0, 1]
              }],
              grid: {
                left: '3%',
                right: '4%',
                top: '48',
                bottom: '80',
                containLabel: true
              },
              xAxis: {
                type: 'time',
                boundaryGap: false,
                data: xAxisArr,
                axisLabel: {
                  // formatter: '{MM}-{dd} {hh}:{mm}'
                  formatter: function (value, index) {
                      return utils.timestampToString(value, 'MM-dd HH:mm')
                  }
                },
                axisLine: {
                  show: true,
                  color: ['#777777']
                },
                splitLine: {
                  show: true,
                  color: ['#DEDEDE'] ,
                }
              },
              yAxis: yAxisOptions,
              series: seriesData
            };
            this.myChart.setOption(this.options, true)
            this.isBeeper = true
          } else {
            this.$message.error(res.message);
          }
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.settingData.beginTime,
          "endTime": this.settingData.endTime,
          "config": this.settingData,
          "resourceId": this.settingData.resourceId,
          "indicatorParams": this.settingData.indicatorPageSelected.map(item => ({
              "name": item.indicatorName,
              "itemName": item.itemName,
              "alias": item.alias,
              "unit": item.unit,
              "key": item.keyValue
            })
          )
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []
            if(this.form && this.form.length > 0 ) {
              this.form.forEach((item, index) => {
                if(item.unit === '%') {
                  leftYAxisIndexs.push(index)
                }
                legendData.push({
                  name: JSON.parse(item.config).alias,
                  // 强制设置图形为圆。
                  icon: 'circle',
                  // itemStyle: {
                  //   color: 'green'
                  // },
                  textStyle: {
                    color: '#fff'
                  }
                })
                item.data && item.data.length > 0 && item.data.forEach(im => {
                  xAxisArr.push(im.time)
                })
              })
              if(leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
                leftYAxisIndexs.push(0)
              }
              xAxisArr = Array.from(new Set(xAxisArr))
              xAxisArr.sort()
              console.log('xAxisArr:', xAxisArr);
              yAxisOptions.push({
                type: 'value',
                name: '单位：' + this.form[leftYAxisIndexs[0]].unit,
                position: 'left',
                splitLine: {
                  show: true,
                  lineStyle: {
                    type: 'dashed'
                  },
                  color: ['#DEDEDE'] ,
                }
              })
              leftYAxisIndexs.forEach(i => {
                seriesData.push({
                  name: JSON.parse(this.form[i].config).alias,
                  type: 'line',
                  yAxisIndex: 0,
                  areaStyle: {},
                  emphasis: {
                    focus: 'series'
                  },
                  data: this.form[i].data.map(item => [item.time, item.value])
                })
              })
              if(this.form.length > leftYAxisIndexs.length) {
                this.form.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
                  yAxisOptions.push({
                    type: 'value',
                    name: '单位：' + item.unit,
                    position: 'right',
                    offset : 40 * index,
                    splitLine: {
                      show: true,
                      lineStyle: {
                        type: 'dashed'
                      },
                      color: ['#DEDEDE'] ,
                    }
                  })
                  seriesData.push({
                    name: JSON.parse(item.config).alias,
                    type: 'line',
                    yAxisIndex: index + 1,
                    areaStyle: {},
                    emphasis: {
                      focus: 'series'
                    },
                    data: item.data.map(im => [im.time, im.value])
                  })
                })
              }
            }
            this.options.legend.data = legendData
            this.options.xAxis.data = xAxisArr
            this.options.yAxis = yAxisOptions
            this.options.seriesData = seriesData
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
  .lineChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: #2C303B;
  }
</style>