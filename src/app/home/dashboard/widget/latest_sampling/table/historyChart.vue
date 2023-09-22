<template>
  <div class="historyChart-container">
    <div class="timer-wrapper">
      <el-radio-group v-model="form.timeRange" @input="timeRangeChange">
        <el-radio label="1">近24小时</el-radio>
        <el-radio label="7">近7天</el-radio>
        <el-radio label="30">近30天</el-radio>
        <el-radio label="custom" style="">
          <span style="margin-right: 4px;">自定义</span>
          <el-date-picker
            v-model="timeRangeForm.dateTimeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="datePickerChange"
            class="date-picker">
          </el-date-picker>
        </el-radio>
      </el-radio-group>
    </div>
    <div ref="chart" style="width: 100%; height: calc(100% - 48px);"></div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="60"
      @beep="repaitChart"></hite-beeper>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';
   import utils from '@/utils/utils.js'

   export default {
    name: 'historyChart',
    props: {
      indicatorName: {
        type: String
      },
      resourceId: {
        type: Number
      },
      itemName: {
        type: String
      },
      unit: {
        type: String
      },
      keyValue: {
        type: String
      },
      alias: {
        type: String
      }
    },
    data() {
      return {
        myChart: null,
        timeRangeForm: {
          dateTimeRange: null
        },
        form: {
          timeRange: '1',
          beginTime: null,
          endTime: null,
        },
        chartData: [],
        options: null,
        isBeeper: false,
      }
    },
    watch: {
    },
    created() {
    },
    mounted() {
      if(this.form.timeRange !== 'custom') {
        this.computeTime(this.form.timeRange)
        this.init()
      }
      window.addEventListener('resize', this.resize)
    },
    methods: {
      init() {
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.form.beginTime,
          "endTime": this.form.endTime,
          "resourceId": this.resourceId,
          "indicatorParams": [{
            "name": this.indicatorName,
            "itemName": this.itemName,
            "alias": this.alias,
            "unit": this.unit,
            "key": this.keyValue
          }]
        }).then(res => {
          if(res.status == 200) {
            this.chartData = res.data
            if(!this.chartData || this.chartData.length === 0) {
              return
            }
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []

            this.chartData.forEach((item, index) => {
              if(item.unit === '%') {
                leftYAxisIndexs.push(index)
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
              leftYAxisIndexs.push(0)
            }
            xAxisArr = Array.from(new Set(xAxisArr))
            xAxisArr.sort()
            yAxisOptions.push({
              type: 'value',
              name: '单位：' + this.chartData[leftYAxisIndexs[0]].unit,
              position: 'left',
              splitLine: {
                show: true,
                lineStyle: {
                  type: 'dashed'
                },
                color: ['#DEDEDE'] ,
              },
              axisLabel: {
                show: true,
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
                name: JSON.parse(this.chartData[i].config).alias,
                type: 'line',
                symbolSize:0,
                yAxisIndex: 0,
                areaStyle: {},
                emphasis: {
                  focus: 'series'
                },
                data: this.chartData[i].data.map(item => [item.time, item.value, this.chartData[i].unit])
              })
            })
            if(this.chartData.length > leftYAxisIndexs.length) {
              this.chartData.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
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
                  },
                  axisLabel: {
                    show: true,
                    formatter: function (value) {
                      if(parseFloat(value).toString() === "NaN") {
                        return value
                      }
                      return Math.floor(100 * parseFloat(value)) / 100
                    }
                  }
                })
                seriesData.push({
                  name: JSON.parse(item.config).alias,
                  type: 'line',
                  symbolSize:0,
                  yAxisIndex: index + 1,
                  areaStyle: {},
                  emphasis: {
                    focus: 'series'
                  },
                  data: item.data.map(im => [im.time, im.value, item.unit])
                })
              })
            }

            this.options = {
              tooltip: {
                trigger: 'axis',
                axisPointer: {
                  type: 'cross',
                  label: {
                    backgroundColor: '#6a7985'
                  }
                },
                formatter: function(params) {
                  let str = utils.timestampToString(params[0].data[0], 'MM-dd HH:mm') + "<br />";
                  params.forEach((item) => {
                    str +=
                      '<span style="display:inline-block;margin-right:5px;border-radius:50%;width:10px;height:10px;left:5px;background-color:'+item.color+'"></span>' + item.seriesName + " : " + item.data[1] + (item.data[2] != null? item.data[2]: '') + "<br />";
                  });
                  return str;
                }
              },
              legend: {
                type: 'scroll',
                padding: [5, 50],
                bottom : '8',
                textStyle: {
                  color: []
                },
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
                right: 40,
                top: '48',
                bottom: '80',
                containLabel: true
              },
              xAxis: {
                type: 'time',
                boundaryGap: false,
                data: xAxisArr,
                min: this.form.beginTime,
                max: this.form.endTime,
                axisLabel: {
                  hideOverlap: true,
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
          "beginTime": this.form.beginTime,
          "endTime": this.form.endTime,
          "resourceId": this.resourceId,
          "indicatorParams": [{
            "name": this.indicatorName,
            "itemName": this.itemName,
            "alias": this.alias,
            "unit": this.unit,
            "key": this.keyValue
          }]
        }).then(res => {
          if(res.status == 200) {
            this.chartData = res.data
            if(!this.chartData || this.chartData.length === 0) {
              return
            }
            let xAxisArr = []
            const yAxisOptions = []
            const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
            const legendData = []
            const seriesData = []

            this.chartData.forEach((item, index) => {
              if(item.unit === '%') {
                leftYAxisIndexs.push(index)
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
              leftYAxisIndexs.push(0)
            }
            xAxisArr = Array.from(new Set(xAxisArr))
            xAxisArr.sort()
            yAxisOptions.push({
              type: 'value',
              name: '单位：' + this.chartData[leftYAxisIndexs[0]].unit,
              position: 'left',
              splitLine: {
                show: true,
                lineStyle: {
                  type: 'dashed'
                },
                color: ['#DEDEDE'] ,
              },
              axisLabel: {
                show: true,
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
                name: JSON.parse(this.chartData[i].config).alias,
                type: 'line',
                symbolSize:0,
                yAxisIndex: 0,
                areaStyle: {},
                emphasis: {
                  focus: 'series'
                },
                data: this.chartData[i].data.map(item => [item.time, item.value, this.chartData[i].unit])
              })
            })
            if(this.chartData.length > leftYAxisIndexs.length) {
              this.chartData.filter((item, index) => !leftYAxisIndexs.includes(index)).forEach((item, index) => {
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
                  },
                  axisLabel: {
                    show: true,
                    formatter: function (value) {
                      if(parseFloat(value).toString() === "NaN") {
                        return value
                      }
                      return Math.floor(100 * parseFloat(value)) / 100
                    }
                  }
                })
                seriesData.push({
                  name: JSON.parse(item.config).alias,
                  type: 'line',
                  symbolSize:0,
                  yAxisIndex: index + 1,
                  areaStyle: {},
                  emphasis: {
                    focus: 'series'
                  },
                  data: item.data.map(im => [im.time, im.value, item.unit])
                })
              })
            }

            this.options.legend.data = legendData
            this.options.xAxis.min = this.form.beginTime
            this.options.xAxis.max = this.form.endTime
            this.options.xAxis.data = xAxisArr
            this.options.yAxis = yAxisOptions
            this.options.seriesData = seriesData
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
      },
      timeRangeChange(val) {
        this.computeTime(val)
        this.repaitChart()
      },
      computeTime(val) {
        if(val === '1') {
          const times = new Date()
          this.form.beginTime = times.getTime() - 86400000
          this.form.endTime = times.getTime()
        } else if(val === '7') {
          const times = new Date()
          this.form.beginTime = times.getTime() - 86400000*7
          this.form.endTime = times.getTime()
        } else if(val === '30') {
          const times = new Date()
          this.form.beginTime = times.getTime() - 86400000*30
          this.form.endTime = times.getTime()
        }
      },
      datePickerChange(val) {
        this.form.beginTime = this.timeRangeForm.dateTimeRange[0]? new Date(this.timeRangeForm.dateTimeRange[0]).getTime(): null
        this.form.endTime = this.timeRangeForm.dateTimeRange[1]? new Date(this.timeRangeForm.dateTimeRange[1]).getTime(): null
        this.repaitChart()
      }
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
    }
   }
</script>

<style lang="scss" scoped>
  .historyChart-container{
    width: 900px;
    height: 390px;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
    margin: 0 auto;
    background: #2C303B;
    .timer-wrapper {
      height: 32px;
      margin-top: 8px;
      margin-bottom: 8px;
      .date-picker {
        height: 32px;
        line-height: 24px;
        ::v-deep {
          .el-input__icon {
            line-height: 24px;
          }
          .el-range-separator {
            line-height: 24px;
          }

        }
      }
    }
  }
</style>