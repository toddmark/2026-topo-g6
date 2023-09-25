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
        this.chartData = [{
            "config": "{\"alias\":\"设备性能-CPU使用率\",\"itemName\":\"cpuUsage\",\"name\":\"sw_devPerf\",\"unit\":\"%\"}",
            "data": [
                {
                    "time": 1694488030900,
                    "value": 4
                },
                {
                    "time": 1694488630939,
                    "value": 33
                },
                {
                    "time": 1694488930942,
                    "value": 20
                },
                {
                    "time": 1694489230960,
                    "value": 12
                },
                {
                    "time": 1694490431041,
                    "value": 37
                },
                {
                    "time": 1694490731048,
                    "value": 17
                },
                {
                    "time": 1694491031066,
                    "value": 10
                },
                {
                    "time": 1694491331075,
                    "value": 11
                },
                {
                    "time": 1694491631101,
                    "value": 9
                },
                {
                    "time": 1694492531172,
                    "value": 13
                },
                {
                    "time": 1694492831199,
                    "value": 9
                },
                {
                    "time": 1694493431226,
                    "value": 20
                },
                {
                    "time": 1694494031238,
                    "value": 17
                },
                {
                    "time": 1694494331241,
                    "value": 10
                },
                {
                    "time": 1694494631244,
                    "value": 9
                },
                {
                    "time": 1694495231282,
                    "value": 0
                },
                {
                    "time": 1694495996643,
                    "value": 4
                },
                {
                    "time": 1694496128791,
                    "value": 18
                },
                {
                    "time": 1694496143810,
                    "value": 17
                },
                {
                    "time": 1694496158823,
                    "value": 19
                },
                {
                    "time": 1694496439455,
                    "value": 60
                },
                {
                    "time": 1694496739467,
                    "value": 37
                },
                {
                    "time": 1694497939525,
                    "value": 75
                },
                {
                    "time": 1694499139606,
                    "value": 55
                },
                {
                    "time": 1694499739647,
                    "value": 54
                },
                {
                    "time": 1694500039657,
                    "value": 18
                },
                {
                    "time": 1694500339660,
                    "value": 0
                },
                {
                    "time": 1694502139887,
                    "value": 60
                },
                {
                    "time": 1694502739924,
                    "value": 20
                },
                {
                    "time": 1694503040004,
                    "value": 35
                },
                {
                    "time": 1694503640049,
                    "value": 36
                },
                {
                    "time": 1694503940078,
                    "value": 22
                },
                {
                    "time": 1694504540116,
                    "value": 21
                },
                {
                    "time": 1694504840170,
                    "value": 36
                },
                {
                    "time": 1694505140172,
                    "value": 8
                },
                {
                    "time": 1694505440189,
                    "value": 2
                },
                {
                    "time": 1694506940327,
                    "value": 72
                },
                {
                    "time": 1694508440522,
                    "value": 40
                },
                {
                    "time": 1694508740538,
                    "value": 36
                },
                {
                    "time": 1694509040561,
                    "value": 28
                },
                {
                    "time": 1694509340579,
                    "value": 43
                },
                {
                    "time": 1694509640593,
                    "value": 12
                },
                {
                    "time": 1694512040774,
                    "value": 44
                },
                {
                    "time": 1694512940946,
                    "value": 10
                },
                {
                    "time": 1694513540987,
                    "value": 27
                },
                {
                    "time": 1694513840989,
                    "value": 37
                },
                {
                    "time": 1694514741120,
                    "value": 15
                },
                {
                    "time": 1694515041168,
                    "value": 51
                },
                {
                    "time": 1694515341192,
                    "value": 18
                },
                {
                    "time": 1694516541385,
                    "value": 13
                },
                {
                    "time": 1694516841399,
                    "value": 66
                },
                {
                    "time": 1694517141438,
                    "value": 50
                },
                {
                    "time": 1694517741482,
                    "value": 80
                },
                {
                    "time": 1694518941721,
                    "value": 0
                },
                {
                    "time": 1694519241787,
                    "value": 34
                },
                {
                    "time": 1694519841897,
                    "value": 23
                },
                {
                    "time": 1694521642242,
                    "value": 77
                },
                {
                    "time": 1694522842429,
                    "value": 18
                },
                {
                    "time": 1694523142507,
                    "value": 23
                },
                {
                    "time": 1694523442526,
                    "value": 53
                },
                {
                    "time": 1694524042698,
                    "value": 13
                },
                {
                    "time": 1694524342708,
                    "value": 18
                },
                {
                    "time": 1694525242850,
                    "value": 2
                },
                {
                    "time": 1694526442955,
                    "value": 19
                },
                {
                    "time": 1694527043058,
                    "value": 71
                },
                {
                    "time": 1694527643164,
                    "value": 65
                },
                {
                    "time": 1694528243249,
                    "value": 16
                },
                {
                    "time": 1694528543262,
                    "value": 0
                },
                {
                    "time": 1694528843270,
                    "value": 38
                },
                {
                    "time": 1694530043453,
                    "value": 36
                },
                {
                    "time": 1694530643570,
                    "value": 17
                },
                {
                    "time": 1694530943599,
                    "value": 18
                },
                {
                    "time": 1694531543632,
                    "value": 11
                },
                {
                    "time": 1694531843636,
                    "value": 14
                },
                {
                    "time": 1694532143723,
                    "value": 72
                },
                {
                    "time": 1694532443752,
                    "value": 71
                },
                {
                    "time": 1694533043847,
                    "value": 22
                },
                {
                    "time": 1694533343911,
                    "value": 11
                },
                {
                    "time": 1694533643938,
                    "value": 38
                },
                {
                    "time": 1694534844165,
                    "value": 52
                },
                {
                    "time": 1694535144192,
                    "value": 34
                },
                {
                    "time": 1694535444251,
                    "value": 32
                },
                {
                    "time": 1694536344421,
                    "value": 11
                },
                {
                    "time": 1694537844700,
                    "value": 9
                },
                {
                    "time": 1694538144713,
                    "value": 17
                },
                {
                    "time": 1694538444752,
                    "value": 22
                },
                {
                    "time": 1694538744830,
                    "value": 0
                },
                {
                    "time": 1694539344918,
                    "value": 6
                },
                {
                    "time": 1694539944950,
                    "value": 23
                },
                {
                    "time": 1694540245013,
                    "value": 27
                },
                {
                    "time": 1694541145202,
                    "value": 2
                },
                {
                    "time": 1694541445284,
                    "value": 25
                },
                {
                    "time": 1694542345371,
                    "value": 3
                },
                {
                    "time": 1694542645434,
                    "value": 7
                },
                {
                    "time": 1694542945499,
                    "value": 8
                },
                {
                    "time": 1694543245534,
                    "value": 0
                },
                {
                    "time": 1694543545547,
                    "value": 5
                },
                {
                    "time": 1694544145553,
                    "value": 22
                },
                {
                    "time": 1694544745675,
                    "value": 17
                },
                {
                    "time": 1694545345818,
                    "value": 18
                },
                {
                    "time": 1694545645869,
                    "value": 14
                },
                {
                    "time": 1694545945883,
                    "value": 11
                },
                {
                    "time": 1694547146048,
                    "value": 39
                },
                {
                    "time": 1694548046257,
                    "value": 0
                },
                {
                    "time": 1694548346294,
                    "value": 8
                },
                {
                    "time": 1694548946364,
                    "value": 11
                },
                {
                    "time": 1694549246424,
                    "value": 10
                },
                {
                    "time": 1694549546508,
                    "value": 2
                },
                {
                    "time": 1694550746747,
                    "value": 9
                },
                {
                    "time": 1694551046827,
                    "value": 2
                },
                {
                    "time": 1694551946927,
                    "value": 9
                },
                {
                    "time": 1694552547066,
                    "value": 33
                },
                {
                    "time": 1694552847118,
                    "value": 6
                },
                {
                    "time": 1694553147137,
                    "value": 1
                },
                {
                    "time": 1694553447174,
                    "value": 5
                },
                {
                    "time": 1694553747266,
                    "value": 8
                },
                {
                    "time": 1694554647410,
                    "value": 2
                },
                {
                    "time": 1694555547536,
                    "value": 74
                },
                {
                    "time": 1694555847548,
                    "value": 29
                },
                {
                    "time": 1694556147599,
                    "value": 16
                },
                {
                    "time": 1694557647740,
                    "value": 41
                },
                {
                    "time": 1694558247824,
                    "value": 20
                },
                {
                    "time": 1694558547902,
                    "value": 9
                },
                {
                    "time": 1694559148026,
                    "value": 13
                },
                {
                    "time": 1694559448095,
                    "value": 11
                },
                {
                    "time": 1694559748100,
                    "value": 10
                },
                {
                    "time": 1694560648235,
                    "value": 7
                },
                {
                    "time": 1694560948315,
                    "value": 10
                },
                {
                    "time": 1694561548395,
                    "value": 21
                },
                {
                    "time": 1694561848408,
                    "value": 0
                },
                {
                    "time": 1694562148455,
                    "value": 20
                },
                {
                    "time": 1694562748517,
                    "value": 10
                },
                {
                    "time": 1694563048545,
                    "value": 18
                },
                {
                    "time": 1694563648646,
                    "value": 4
                },
                {
                    "time": 1694563948729,
                    "value": 4
                },
                {
                    "time": 1694565449024,
                    "value": 1
                },
                {
                    "time": 1694567849348,
                    "value": 10
                },
                {
                    "time": 1694568449444,
                    "value": 25
                },
                {
                    "time": 1694569349520,
                    "value": 10
                },
                {
                    "time": 1694569649575,
                    "value": 9
                },
                {
                    "time": 1694571149641,
                    "value": 10
                },
                {
                    "time": 1694571449655,
                    "value": 9
                },
                {
                    "time": 1694571749671,
                    "value": 7
                },
                {
                    "time": 1694572049700,
                    "value": 3
                },
                {
                    "time": 1694572949803,
                    "value": 9
                },
                {
                    "time": 1694573249811,
                    "value": 21
                },
                {
                    "time": 1694573549863,
                    "value": 42
                }
            ],
            "label": "设备性能-CPU使用率",
            "unit": "%"
        }]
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
      },
      resize() {
        this.$nextTick(() => {
          this.myChart && this.myChart.resize()
        })
      },
      timeRangeChange(val) {
        this.computeTime(val)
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