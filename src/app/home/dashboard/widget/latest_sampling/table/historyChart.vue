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
            :disabled="form.timeRange != 'custom'"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :picker-options="pickerOptions"
            :default-time="['00:00:00', '00:00:00']"
            format="yyyy-MM-dd HH:mm:ss"
            @change="datePickerChange"
            v-if="form.timeRange == 'custom'"
            class="date-picker">
          </el-date-picker>
        </el-radio>
      </el-radio-group>
    </div>
    <div ref="chart" style="width: 100%; height: calc(100% - 48px);"></div>
    <hite-beeper v-if="isBeeper && frequency != -1" type="timer" :timeout="60" @beep="repaintChart"></hite-beeper>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import widgetService from '@/api/home/widget/widgetService.js';
import utils from '@/utils/utils.js'

export default {
  name: 'historyChart',
  props: {
    data: {
      type: Object
    },
    frequency: {
      type: Number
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
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
      chartData: [],
      options: null,
      isBeeper: false,
    }
  },
  watch: {},
  created() {
  },
  mounted() {
    if (this.form.timeRange !== 'custom') {
      this.computeTime(this.form.timeRange)
      this.init()
    }
  },
  beforeDestroy() {
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },
  methods: {
    init() {
      widgetService.queryWidgetByName.call(this, 'performance', {
        beginTime: this.form.beginTime,
        endTime: this.form.endTime,
        indicatorParams: [{
          resourceClass: this.data.resourceClass,
          resourceId: this.data.resourceId,
          name: this.data.indicatorName,
          itemName: this.data.itemName,
          alias: this.data.alias,
          unit: this.data.unit,
          key: this.data.keyValue
        }]
      }).then(res => {
        if (res.status == 200) {
          this.chartData = res.data[0].list
          if (!this.$refs.chart) {
            return
          }
          if (!this.chartData || this.chartData.length === 0) {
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
          this.chartData.forEach((item, index) => {
            if (item.unit === '%') {
              leftYAxisIndexs.push(index)
              if (unitIndxObj['%'] == null) {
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
          if (leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
            const unit = this.chartData[0].unit
            leftYAxisIndexs.push(0)
            if (unit == null || unit == '') {
              unitIndxObj['no-unit'] = 0
              if (unitIndxObj['no-unit'] == null) {
                unitIndxObj['no-unit'] = unitIndx
              }
            } else {
              unitIndxObj[unit] = 0
              if (unitIndxObj[unit] == null) {
                unitIndxObj[unit] = unitIndx
              }
            }

            for (let i = 1; i < this.chartData.length; i++) {
              if (unit == null || unit == '') {
                if (this.chartData[i].unit == null || this.chartData[i].unit == '') {
                  leftYAxisIndexs.push(i)
                  unitIndxObj['no-unit'] = i
                }
              } else {
                if (this.chartData[i].unit == unit) {
                  leftYAxisIndexs.push(i)
                  unitIndxObj[unit] = i
                }
              }
            }
          }
          unitIndx++
          xAxisArr = Array.from(new Set(xAxisArr))
          xAxisArr.sort()
          let max = 0
          for (let idx of leftYAxisIndexs) {
            this.chartData[idx].data.forEach(d => {
              if (max < d.value) {
                max = d.value
              }
            })
          }
          if(max == 0) {
            max = 1
          }
          yAxisOptions.push({
            type: 'value',
            // name: this.chartData[leftYAxisIndexs[0]].unit,
            // nameLocation: 'end',
            // nameTextStyle: {
            //   align: 'center',
            //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
            // },
            // nameGap: 15,
            interval: max / 5,
            splitNumber: 5,
            min: 0,
            max: max,
            position: 'left',
            axisLine: {
              show: true,
              "lineStyle": {
                "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              }
            },
            splitLine: {
              lineStyle: {
                color: [
                  this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                ]
              }
            },
            axisTick: {
              lineStyle: {
                color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              }
            },
            axisLabel: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              formatter: value => {
                if (parseFloat(value).toString() === "NaN") {
                  return value
                }
                // let v = Math.floor(100 * parseFloat(value)) / 100
                // v = this.numUnitTransf(v)
                // return v
                if (this.chartData[leftYAxisIndexs[0]].unit != '%') {
                  return this.__tFormatUnit(value, this.chartData[leftYAxisIndexs[0]].unit)
                } else { // %的不转换
                  return parseInt(value * 100) / 100 + this.chartData[leftYAxisIndexs[0]].unit
                }
              }
            }
          })
          leftYAxisIndexs.forEach(i => {
            const lineData = this.chartData[i].data.map(item => ({
              value: [item.time, item.value, this.chartData[i].unit],
              label: {
                show: false
              },
            }))
            seriesData.push({
              type: 'line',
              name: JSON.parse(this.chartData[i].config).alias,
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < lineData.length) {
                      if(lineData[dataIndex + 1].value[1] == null || lineData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == lineData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              smooth: true,
              yAxisIndex: 0,
              itemStyle: {
                color: this.$$colors[i]
              },
              connectNulls: false,
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0, color: this.toColorRgba(this.$$colors[i], 0.3) // 0% 处的颜色
                  }, {
                    offset: 1, color: this.toColorRgba(this.$$colors[i], 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: lineData
            })
          })
          if (this.chartData.length > leftYAxisIndexs.length) {
            let unitMaxObj = {}
            this.chartData.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  item.data.forEach(d => {
                    if (unitMaxObj['no-unit'] == null) {
                      unitMaxObj['no-unit'] = d.value
                    } else {
                      if (unitMaxObj['no-unit'] < d.value) {
                        unitMaxObj['no-unit'] = d.value
                      }
                    }
                  })
                } else {
                  item.data.forEach(d => {
                    if (unitMaxObj[item.unit] == null) {
                      unitMaxObj[item.unit] = d.value
                    } else {
                      if (unitMaxObj[item.unit] < d.value) {
                        unitMaxObj[item.unit] = d.value
                      }
                    }
                  })
                }
              }
            })
            for(let [key, value] of Object.entries(unitMaxObj)) {
              if(value === 0) {
                unitMaxObj[key] = 1
              }
            }
            this.chartData.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  if (unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      // name: item.unit,
                      // nameLocation: 'end',
                      // nameTextStyle: {
                      //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      // },
                      interval: unitMaxObj['no-unit'] / 5,
                      splitNumber: 5,
                      min: 0,
                      max: unitMaxObj['no-unit'],
                      position: 'right',
                      offset: 70 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                        "lineStyle": {
                          "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      splitLine: {
                        lineStyle: {
                          color: [
                            this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                          ]
                        }
                      },
                      axisTick: {
                        lineStyle: {
                          color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      axisLabel: {
                        color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                        formatter: value => {
                          if (parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          // let v = Math.floor(100 * parseFloat(value)) / 100
                          // v = this.numUnitTransf(v)
                          // return v
                          if (item.unit != '%') {
                            return this.__tFormatUnit(value, item.unit)
                          } else { // %的不转换
                            return parseInt(value * 100) / 100 + item.unit
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                } else {
                  if (unitIndxObj[item.unit] == null) {
                    unitIndxObj[item.unit] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      // name: item.unit,
                      // nameLocation: 'end',
                      // nameTextStyle: {
                      //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      // },
                      interval: unitMaxObj[item.unit] / 5,
                      splitNumber: 5,
                      min: 0,
                      max: unitMaxObj[item.unit],
                      position: 'right',
                      offset: 70 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                        "lineStyle": {
                          "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      splitLine: {
                        lineStyle: {
                          color: [
                            this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                          ]
                        }
                      },
                      axisTick: {
                        lineStyle: {
                          color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      axisLabel: {
                        color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                        formatter: value => {
                          if (parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          // let v = Math.floor(100 * parseFloat(value)) / 100
                          // v = this.numUnitTransf(v)
                          // return v
                          if (item.unit != '%') {
                            return this.__tFormatUnit(value, item.unit)
                          } else { // %的不转换
                            return parseInt(value * 100) / 100 + item.unit
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                }
                const lineData = item.data.map(im => ({
                  value: [im.time, im.value, item.unit],
                  label: {
                    show: false
                  },
                }))
                seriesData.push({
                  type: 'line',
                  name: JSON.parse(item.config).alias,
                  symbolSize: (params, data) => {
                    if(params[1] != null && params[1] !== '') {
                      const dataIndex = data.dataIndex
                      if(dataIndex == 0) { //第一个点
                        if(dataIndex + 1 < lineData.length) {
                          if(lineData[dataIndex + 1].value[1]  == null || lineData[dataIndex + 1].value[1]  === '') {
                            return 5
                          }
                          return 0
                        } else { // 只有一个点
                          return 5
                        }
                      } else if(dataIndex == lineData.length - 1) { // 最后一个点
                        if(dataIndex - 1 >= 0) {
                          if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                            return 5
                          }
                          return 0
                        } else { // 只有一个点
                          return 0
                        }
                      } else {
                        if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                          return 0
                        } else {
                          return 5
                        }
                      }
                    }
                    return 0
                  },
                  smooth: true,
                  yAxisIndex: unitIndxObj[(item.unit == null || item.unit == '') ? 'no-unit' : item.unit],
                  itemStyle: {
                    color: this.$$colors[index]
                  },
                  connectNulls: false,
                  areaStyle: {
                    color: {
                      type: 'linear',
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [{
                        offset: 0, color: this.toColorRgba(this.$$colors[index], 0.3) // 0% 处的颜色
                      }, {
                        offset: 1, color: this.toColorRgba(this.$$colors[index], 0) // 100% 处的颜色
                      }],
                      global: false // 缺省为 false
                    }
                  },
                  data: lineData,
                })
              }
            })
          }
          this.options = {
            tooltip: {
              show: true,
              trigger: 'axis',
              className: 'port-detail-tooltip',
              formatter: function (params) {
                if (params == null || params.length == 0) {
                  return ''
                }
                let str = ''
                str += utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />";
                params.forEach(param => {
                  str += param.marker + (param.value[1] != null ? param.value[1] : '') + (param.value[2] != null ? param.value[2] : '') + "<br />";
                })
                return str;
              }
            },
            legend: {
              type: 'scroll',
              // padding: [2, 50],
              show: true,
              data: legendData,
              pageTextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
              },
            },
            dataZoom: [{
              type: 'slider',
              orient: 'horizontal',
              bottom: 20,
              xAxisIndex: 0,
              labelFormatter: params => {
                let str = utils.timestampToString(params, 'MM-dd HH:mm').replace(' ', '\n')
                return str
              }
            }],
            grid: {
              left: 20,
              right: 50,
              top: 60,
              bottom: 60,
            },
            xAxis: {
              type: 'time',
              boundaryGap: false,
              data: xAxisArr,
              min: this.form.beginTime,
              max: this.form.endTime,
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                formatter: function (value, index) {
                  return utils.timestampToString(value, 'MM-dd HH:mm')
                }
              },
            },
            yAxis: yAxisOptions,
            series: seriesData
          };
          this.myChart.setOption(this.options, true)
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    repaintChart() {
      widgetService.queryWidgetByName.call(this, 'performance', {
        beginTime: this.form.beginTime,
        endTime: this.form.endTime,
        indicatorParams: [{
          resourceClass: this.data.resourceClass,
          resourceId: this.data.resourceId,
          name: this.data.indicatorName,
          itemName: this.data.itemName,
          alias: this.data.alias,
          unit: this.data.unit,
          key: this.data.keyValue
        }]
      }).then(res => {
        if (res.status == 200) {
          this.chartData = res.data[0].list
          if (!this.chartData || this.chartData.length === 0) {
            return
          }
          let xAxisArr = []
          const yAxisOptions = []
          const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
          const legendData = []
          const seriesData = []

          const unitIndxObj = {}
          let unitIndx = 0
          this.chartData.forEach((item, index) => {
            if (item.unit === '%') {
              leftYAxisIndexs.push(index)
              if (unitIndxObj['%'] == null) {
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
          if (leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
            const unit = this.chartData[0].unit
            leftYAxisIndexs.push(0)
            if (unit == null || unit == '') {
              unitIndxObj['no-unit'] = 0
              if (unitIndxObj['no-unit'] == null) {
                unitIndxObj['no-unit'] = unitIndx
              }
            } else {
              unitIndxObj[unit] = 0
              if (unitIndxObj[unit] == null) {
                unitIndxObj[unit] = unitIndx
              }
            }

            for (let i = 1; i < this.chartData.length; i++) {
              if (unit == null || unit == '') {
                if (this.chartData[i].unit == null || this.chartData[i].unit == '') {
                  leftYAxisIndexs.push(i)
                  unitIndxObj['no-unit'] = i
                }
              } else {
                if (this.chartData[i].unit == unit) {
                  leftYAxisIndexs.push(i)
                  unitIndxObj[unit] = i
                }
              }
            }
          }
          unitIndx++
          xAxisArr = Array.from(new Set(xAxisArr))
          xAxisArr.sort()
          let max = 0
          for (let idx of leftYAxisIndexs) {
            this.chartData[idx].data.forEach(d => {
              if (max < d.value) {
                max = d.value
              }
            })
          }
          if(max == 0) {
            max = 1
          }
          yAxisOptions.push({
            type: 'value',
            // name: this.chartData[leftYAxisIndexs[0]].unit,
            // nameLocation: 'end',
            // nameTextStyle: {
            //   align: 'center',
            //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
            // },
            // nameGap: 15,
            interval: max / 5,
            splitNumber: 5,
            min: 0,
            max: max,
            position: 'left',
            axisLine: {
              show: true,
              "lineStyle": {
                "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              }
            },
            splitLine: {
              lineStyle: {
                color: [
                  this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                ]
              }
            },
            axisTick: {
              lineStyle: {
                color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              }
            },
            axisLabel: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              formatter: value => {
                if (parseFloat(value).toString() === "NaN") {
                  return value
                }
                // let v = Math.floor(100 * parseFloat(value)) / 100
                // v = this.numUnitTransf(v)
                // return v
                if (this.chartData[leftYAxisIndexs[0]].unit != '%') {
                  return this.__tFormatUnit(value, this.chartData[leftYAxisIndexs[0]].unit)
                } else { // %的不转换
                  return parseInt(value * 100) / 100 + this.chartData[leftYAxisIndexs[0]].unit
                }
              }
            }
          })
          leftYAxisIndexs.forEach(i => {
            const lineData = this.chartData[i].data.map(im => ({
              value: [im.time, im.value, im.unit],
              label: {
                show: false,
              },
            }))
            seriesData.push({
              type: 'line',
              name: JSON.parse(this.chartData[i].config).alias,
              symbolSize: (params, data) => {
                if(params[1] != null && params[1] !== '') {
                  const dataIndex = data.dataIndex
                  if(dataIndex == 0) { //第一个点
                    if(dataIndex + 1 < lineData.length) {
                      if(lineData[dataIndex + 1].value[1]  == null || lineData[dataIndex + 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 5
                    }
                  } else if(dataIndex == lineData.length - 1) { // 最后一个点
                    if(dataIndex - 1 >= 0) {
                      if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                        return 5
                      }
                      return 0
                    } else { // 只有一个点
                      return 0
                    }
                  } else {
                    if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                      return 0
                    } else {
                      return 5
                    }
                  }
                }
                return 0
              },
              smooth: true,
              yAxisIndex: 0,
              itemStyle: {
                color: this.$$colors[i]
              },
              connectNulls: false,
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0, color: this.toColorRgba(this.$$colors[i], 0.3) // 0% 处的颜色
                  }, {
                    offset: 1, color: this.toColorRgba(this.$$colors[i], 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              data: lineData,
            })
          })
          if (this.chartData.length > leftYAxisIndexs.length) {
            let unitMaxObj = {}
            this.chartData.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  item.data.forEach(d => {
                    if (unitMaxObj['no-unit'] == null) {
                      unitMaxObj['no-unit'] = d.value
                    } else {
                      if (unitMaxObj['no-unit'] < d.value) {
                        unitMaxObj['no-unit'] = d.value
                      }
                    }
                  })
                } else {
                  item.data.forEach(d => {
                    if (unitMaxObj[item.unit] == null) {
                      unitMaxObj[item.unit] = d.value
                    } else {
                      if (unitMaxObj[item.unit] < d.value) {
                        unitMaxObj[item.unit] = d.value
                      }
                    }
                  })
                }
              }
            })
            for(let [key, value] of Object.entries(unitMaxObj)) {
              if(value === 0) {
                unitMaxObj[key] = 1
              }
            }
            this.chartData.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  if (unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      // name: item.unit,
                      // nameLocation: 'end',
                      // nameTextStyle: {
                      //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      // },
                      interval: unitMaxObj['no-unit'] / 5,
                      splitNumber: 5,
                      min: 0,
                      max: unitMaxObj['no-unit'],
                      position: 'right',
                      offset: 70 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                        "lineStyle": {
                          "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      splitLine: {
                        lineStyle: {
                          color: [
                            this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                          ]
                        }
                      },
                      axisTick: {
                        lineStyle: {
                          color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      axisLabel: {
                        color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                        formatter: value => {
                          if (parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          // let v = Math.floor(100 * parseFloat(value)) / 100
                          // v = this.numUnitTransf(v)
                          // return v
                          if (item.unit != '%') {
                            return this.__tFormatUnit(value, item.unit)
                          } else { // %的不转换
                            return parseInt(value * 100) / 100 + item.unit
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                } else {
                  if (unitIndxObj[item.unit] == null) {
                    unitIndxObj[item.unit] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      // name: item.unit,
                      // nameLocation: 'end',
                      // nameTextStyle: {
                      //   color: this.$$theme == 'dark'? "#FFFFFF": "#262626",
                      // },
                      interval: unitMaxObj[item.unit] / 5,
                      splitNumber: 5,
                      min: 0,
                      max: unitMaxObj[item.unit],
                      position: 'right',
                      offset: 70 * (unitIndx - 1),
                      axisLine: {
                        show: true,
                        "lineStyle": {
                          "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      splitLine: {
                        lineStyle: {
                          color: [
                            this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                          ]
                        }
                      },
                      axisTick: {
                        lineStyle: {
                          color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                        }
                      },
                      axisLabel: {
                        color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                        formatter: value => {
                          if (parseFloat(value).toString() === "NaN") {
                            return value
                          }
                          // let v = Math.floor(100 * parseFloat(value)) / 100
                          // v = this.numUnitTransf(v)
                          // return v
                          if (item.unit != '%') {
                            return this.__tFormatUnit(value, item.unit)
                          } else { // %的不转换
                            return parseInt(value * 100) / 100 + item.unit
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                }
                const lineData = item.data.map(im => ({
                  value: [im.time, im.value, item.unit],
                  label: {
                    show: false,
                  },
                }))
                seriesData.push({
                  type: 'line',
                  name: JSON.parse(item.config).alias,
                  symbolSize: (params, data) => {
                    if(params[1] != null && params[1] !== '') {
                      const dataIndex = data.dataIndex
                      if(dataIndex == 0) { //第一个点
                        if(dataIndex + 1 < lineData.length) {
                          if(lineData[dataIndex + 1].value[1]  == null || lineData[dataIndex + 1].value[1]  === '') {
                            return 5
                          }
                          return 0
                        } else { // 只有一个点
                          return 5
                        }
                      } else if(dataIndex == lineData.length - 1) { // 最后一个点
                        if(dataIndex - 1 >= 0) {
                          if(lineData[dataIndex - 1].value[1]  == null || lineData[dataIndex - 1].value[1]  === '') {
                            return 5
                          }
                          return 0
                        } else { // 只有一个点
                          return 0
                        }
                      } else {
                        if((lineData[dataIndex - 1].value[1]  != null && lineData[dataIndex - 1].value[1]  !== '') || (lineData[dataIndex + 1].value[1]  != null && lineData[dataIndex + 1].value[1]  !== '')) {
                          return 0
                        } else {
                          return 5
                        }
                      }
                    }
                    return 0
                  },
                  smooth: true,
                  yAxisIndex: unitIndxObj[(item.unit == null || item.unit == '') ? 'no-unit' : item.unit],
                  itemStyle: {
                    color: this.$$colors[index]
                  },
                  connectNulls: false,
                  areaStyle: {
                    color: {
                      type: 'linear',
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [{
                        offset: 0, color: this.toColorRgba(this.$$colors[index], 0.3) // 0% 处的颜色
                      }, {
                        offset: 1, color: this.toColorRgba(this.$$colors[index], 0) // 100% 处的颜色
                      }],
                      global: false // 缺省为 false
                    }
                  },
                  data: lineData,
                })
              }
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    timeRangeChange(val) {
      if (val != 'custom') {
        this.timeRangeForm.dateTimeRange = null
        this.computeTime(val)
        this.repaintChart()
      }
    },
    computeTime(val) {
      if (val === '1') {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000
        this.form.endTime = times.getTime()
      } else if (val === '7') {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000 * 7
        this.form.endTime = times.getTime()
      } else if (val === '30') {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000 * 30
        this.form.endTime = times.getTime()
      }
    },
    datePickerChange(val) {
      if (val == null) { // 清空了
        this.myChart.clear()
        return
      }
      this.form.beginTime = this.timeRangeForm.dateTimeRange && this.timeRangeForm.dateTimeRange[0] ? new Date(this.timeRangeForm.dateTimeRange[0]).getTime() : null
      this.form.endTime = this.timeRangeForm.dateTimeRange && this.timeRangeForm.dateTimeRange[1] ? new Date(this.timeRangeForm.dateTimeRange[1]).getTime() : null
      this.repaintChart()
    },
    toColorRgba(color, opacity) {
      // 16进制颜色值的正则
      const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
      // 把颜色变成小写
      let lColor = color.toLowerCase();
      if (reg.test(lColor)) {
        // 如果只有三位的值，需要转换成六位 #fff => #ffffff
        if (lColor.length == 4) {
          var colorNew = '#';
          for (var i = 1; i < 4; i += 1) {
            colorNew += lColor.slice(i, i + 1).concat(lColor.slice(i, i + 1));
          }
          lColor = colorNew;
        }
        // 处理六位的颜色值，转为RGB格式
        var colorChange = [];
        for (var i = 1; i < 7; i += 2) {
          colorChange.push(parseInt('0x' + lColor.slice(i, i + 2)));
        }
        var rgbaStr = 'rgba(' + colorChange.join(',') + ',' + opacity + ')';
        return rgbaStr;
      } else {
        return lColor;
      }
    },
    numUnitTransf(v) {
      if (v >= 10000 && v < 10000000) {
        v = Math.floor(v / 1000) + 'K'
      } else if (v >= 10000000 && v < 10000000000) {
        v = Math.floor(v / 1000000) + 'M'
      } else if (v >= 10000000000) {
        v = Math.floor(v / 1000000000) + 'G'
      }
      return v
    },
  },
}
</script>

<style lang="scss" scoped>
.historyChart-container {
  width: 900px;
  height: 390px;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 8px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);

  .timer-wrapper {
    height: 32px;
    margin-top: 8px;
    margin-bottom: 8px;
    padding-left: 50px;

    .date-picker {
      width: fit-content;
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
