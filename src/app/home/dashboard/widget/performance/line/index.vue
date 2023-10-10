<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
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
        beginTime: null,
        endTime: null,
        isBeeper: false,
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', this.resize)
    },
    methods: {
      init() {
        this.getTimeRangeTime(this.settingData)
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.beginTime,
          "endTime": this.endTime,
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
            if(!this.form || this.form.length === 0) {
              return
            }
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []

            const unitIndxObj = {}
            let unitIndx = 0
            this.form.forEach((item, index) => {
              if(item.unit === '%') {
                leftYAxisIndexs.push(index)
                if(unitIndxObj['%'] == null) {
                  unitIndxObj['%'] = unitIndx
                }
              }
              legendData.push({
                name: JSON.parse(item.config).alias,
                // 强制设置图形为圆。
                icon: 'circle',
              })
              item.data && item.data.length > 0 && item.data.forEach(im => {
                xAxisArr.push(im.time)
              })
            })
            
            if(leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
              const unit = this.form[0].unit
              leftYAxisIndexs.push(0)
              if(unit == null || unit == '') {
                unitIndxObj['no-unit'] = 0
                if(unitIndxObj['no-unit'] == null) {
                  unitIndxObj['no-unit'] = unitIndx
                }
              } else {
                unitIndxObj[unit] = 0
                if(unitIndxObj[unit] == null) {
                  unitIndxObj[unit] = unitIndx
                }
              }
              
              for(let i = 1; i < this.form.length; i++) {
                if(unit == null || unit == '') {
                  if(this.form[i].unit == null || this.form[i].unit == '') {
                    leftYAxisIndexs.push(i)
                    unitIndxObj['no-unit'] = i
                  }
                } else {
                  if(this.form[i].unit == unit) {
                    leftYAxisIndexs.push(i)
                    unitIndxObj[unit] = i
                  }
                }
              }
            }
            unitIndx++
            xAxisArr = Array.from(new Set(xAxisArr))
            xAxisArr.sort()
            yAxisOptions.push({
              type: 'value',
              name: this.form[leftYAxisIndexs[0]].unit,
              nameLocation: 'end',
              position: 'left',
              axisLine: {
                show: true,
              },
              axisLabel: {
                formatter: function (value) {
                  if(parseFloat(value).toString() === "NaN") {
                    return value
                  }
                  return Math.floor(100 * parseFloat(value)) / 100
                }
              }
            })
            leftYAxisIndexs.forEach(i => {
              seriesData.push({
                name: JSON.parse(this.form[i].config).alias,
                type: 'line',
                yAxisIndex: 0,
                areaStyle: {},
                data: this.form[i].data.map(item => [item.time, item.value, this.form[i].unit])
              })
            })
            if(this.form.length > leftYAxisIndexs.length) {      
              this.form.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
                if((item.unit == null || item.unit == '')) {
                  if(unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      name: item.unit,
                      nameLocation: 'end',
                      position: 'right',
                      offset : 40 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                      },
                      axisLabel: {
                        formatter: function (value) {
                          if(parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          return Math.floor(100 * parseFloat(value)) / 100
                        }
                      }
                    })
                    unitIndx++
                  }
                } else {
                  if(unitIndxObj[item.unit] == null) {
                    unitIndxObj[item.unit] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      name: item.unit,
                      nameLocation: 'end',
                      position: 'right',
                      offset : 40 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                      },
                      axisLabel: {
                        formatter: function (value) {
                          if(parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          return Math.floor(100 * parseFloat(value)) / 100
                        }
                      }
                    })
                    unitIndx++
                  }
                }
                
                seriesData.push({
                  name: JSON.parse(item.config).alias,
                  type: 'line',
                  yAxisIndex: unitIndxObj[(item.unit == null || item.unit == '')? 'no-unit': item.unit],
                  areaStyle: {},
                  data: item.data.map(im => [im.time, im.value, item.unit])
                })
              })
            }
            this.options = {
              tooltip: {
                formatter: function(params) {
                  if(params == null) {
                    return ''
                  }
                  let str = utils.timestampToString(params.data[0], 'MM-dd HH:mm') + "<br />";
                  str += '<span style="display:inline-block;margin-right:5px;border-radius:50%;width:10px;height:10px;left:5px;background-color:'+params.color+'"></span>' + params.seriesName + " : " + params.data[1] + (params.data[2] != null? params.data[2]: '') + "<br />";
                  return str;
                }
              },
              legend: {
                type: 'scroll',
                bottom : '8',
                data: legendData
              },
              dataZoom: [{
                type: 'slider',
                orient: 'horizontal',
                bottom: 40,
                xAxisIndex: 0,
              }],
              grid: {
                left: 40,
                right: unitIndx * 40,
                top: '48',
                bottom: '80',
                containLabel: true
              },
              xAxis: {
                type: 'time',
                boundaryGap: false,
                data: xAxisArr,
                min: this.beginTime,
                max: this.endTime,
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
        this.getTimeRangeTime(this.settingData)
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.beginTime,
          "endTime": this.endTime,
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
            if(!this.form || this.form.length === 0) {
              return
            }
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []

            const unitIndxObj = {}
            let unitIndx = 0
            this.form.forEach((item, index) => {
              if(item.unit === '%') {
                leftYAxisIndexs.push(index)
                if(unitIndxObj['%'] == null) {
                  unitIndxObj['%'] = unitIndx
                }
              }
              legendData.push({
                name: JSON.parse(item.config).alias,
                // 强制设置图形为圆。
                icon: 'circle',
              })
              item.data && item.data.length > 0 && item.data.forEach(im => {
                xAxisArr.push(im.time)
              })
            })
            if(leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
              const unit = this.form[0].unit
              leftYAxisIndexs.push(0)
              if(unit == null || unit == '') {
                unitIndxObj['no-unit'] = 0
                if(unitIndxObj['no-unit'] == null) {
                  unitIndxObj['no-unit'] = unitIndx
                }
              } else {
                unitIndxObj[unit] = 0
                if(unitIndxObj[unit] == null) {
                  unitIndxObj[unit] = unitIndx
                }
              }
              
              for(let i = 1; i < this.form.length; i++) {
                if(unit == null || unit == '') {
                  if(this.form[i].unit == null || this.form[i].unit == '') {
                    leftYAxisIndexs.push(i)
                    unitIndxObj['no-unit'] = i
                  }
                } else {
                  if(this.form[i].unit == unit) {
                    leftYAxisIndexs.push(i)
                    unitIndxObj[unit] = i
                  }
                }
              }
            }
            unitIndx++
            xAxisArr = Array.from(new Set(xAxisArr))
            xAxisArr.sort()
            yAxisOptions.push({
              type: 'value',
              name: this.form[leftYAxisIndexs[0]].unit,
              nameLocation: 'end',
              position: 'left',
              axisLine: {
                show: true,
              },
              axisLabel: {
                formatter: function (value) {
                  if(parseFloat(value).toString() === "NaN") {
                    return value
                  }
                  return Math.floor(100 * parseFloat(value)) / 100
                }
              }
            })
            leftYAxisIndexs.forEach(i => {
              seriesData.push({
                name: JSON.parse(this.form[i].config).alias,
                type: 'line',
                yAxisIndex: 0,
                areaStyle: {},
                data: this.form[i].data.map(item => [item.time, item.value, this.form[i].unit])
              })
            })
            if(this.form.length > leftYAxisIndexs.length) {
              this.form.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
                if((item.unit == null || item.unit == '')) {
                  if(unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      name: item.unit,
                      nameLocation: 'end',
                      position: 'right',
                      offset : 40 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                      },
                      axisLabel: {
                        formatter: function (value) {
                          if(parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          return Math.floor(100 * parseFloat(value)) / 100
                        }
                      }
                    })
                    unitIndx++
                  }
                } else {
                  if(unitIndxObj[item.unit] == null) {
                    unitIndxObj[item.unit] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      name: item.unit,
                      nameLocation: 'end',
                      position: 'right',
                      offset : 40 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                      },
                      axisLabel: {
                        formatter: function (value) {
                          if(parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          return Math.floor(100 * parseFloat(value)) / 100
                        }
                      }
                    })
                    unitIndx++
                  }
                }

                seriesData.push({
                  name: JSON.parse(item.config).alias,
                  type: 'line',
                  yAxisIndex: unitIndxObj[(item.unit == null || item.unit == '')? 'no-unit': item.unit],
                  areaStyle: {},
                  data: item.data.map(im => [im.time, im.value, item.unit])
                })
              })
            }

            this.options.legend.data = legendData
            this.options.xAxis.min = this.beginTime
            this.options.xAxis.max = this.endTime
            this.options.xAxis.data = xAxisArr
            this.options.yAxis = yAxisOptions
            this.options.seriesData = seriesData
            this.myChart.setOption(this.options, true)
          } else {
            this.$message.error(res.message);
          }
        })
      },
      getTimeRangeTime(settingData) {
        if(settingData.timeRange === '1') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '3') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*3
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '7') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*7
          this.endTime = times.getTime()
        } else if(settingData.timeRange === '30') {
          const times = new Date()
          this.beginTime = times.getTime() - 86400000*30
          this.endTime = times.getTime()
        } else if(settingData.timeRange === 'custom') {
          this.beginTime = new Date(settingData.dateTimeRange[0]).getTime()
          this.endTime = new Date(settingData.dateTimeRange[1]).getTime()
        } else if(settingData.timeRange === 'few') {
          const times = new Date()
          this.beginTime = times.getTime() - 3600000 * settingData.fewHours
          this.endTime = times.getTime()
        }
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
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>