<template>
  <div class="lineChart-container">
    <div ref="chart" style="width: 100%; height: 100%;"></div>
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
        this.getTimeRangeTime(this.settingData)
        widgetService.queryWidgetByName('performance', {
          "beginTime": this.beginTime,
          "endTime": this.endTime,
          "config": this.settingData,
          "indicatorParams": this.settingData.indicatorPageSelected.map(item => ({
            "resourceClass": item.resourceClass,
            "resourceId": item.resourceId,
            "indicatorId": item.indicatorId,
            "itemName": item.itemName,
            "alias": item.alias != null && item.alias != ''? item.alias: item.config.indicatorType == 'collection'? (item.config.resourceLabel + '-' + item.config.nameLabel + '-' + item.config.itemNameLabel + '-' + item.key): (item.config.resourceLabel + '-' + item.config.nameLabel + '-' + item.config.itemNameLabel),
            "unit": item.unit,
            "key": item.keyValue,
            "config": item.config
            })
          )
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0].list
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
              // name: this.form[leftYAxisIndexs[0]].unit,
              name: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1? this.form[leftYAxisIndexs[0]].unit: '',
              nameLocation: 'end',
              position: 'left',
              // axisLine: {
              //   show: true,
              // },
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
                type: 'line',
                name: JSON.parse(this.form[i].config).alias,
                yAxisIndex: 0,
                itemStyle: {
                  color: this.$$colors[i]
                },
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
                data: this.form[i].data.map(item => ({
                  value: [item.time, item.value, this.form[i].unit],
                  // label: {
                  //   show: item.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                  // },
                }))
              })
            })
            if(this.form.length > leftYAxisIndexs.length) {
              this.form.forEach((item, index) => {
                if(!leftYAxisIndexs.includes(index)) {
                  if((item.unit == null || item.unit == '')) {
                    if(unitIndxObj['no-unit'] == null) {
                      unitIndxObj['no-unit'] = unitIndx
                      yAxisOptions.push({
                        type: 'value',
                        // name: item.unit,
                        name: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1? item.unit: '',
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
                        // name: item.unit,
                        name: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1? item.unit: '',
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
                    itemStyle: {
                      color: this.$$colors[index]
                    },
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
                    // data: item.data.map(im => [im.time, im.value, item.unit])
                    data: item.data.map(im => ({
                      value: [im.time, im.value, item.unit],
                      // label: {
                      //   show: im.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                      // },
                    })),
                  })
                }
              })
            }
            this.options = {
              tooltip: {
                formatter: function(params) {
                  console.log('params:', params);
                  if(params == null) {
                    return ''
                  }
                  let str = utils.timestampToString(params.value[0], 'MM-dd HH:mm') + "<br />";
                  str += '<span style="display:inline-block;margin-right:5px;border-radius:50%;width:10px;height:10px;left:5px;background-color:'+params.color+'"></span>' + params.seriesName + " : " + params.value[1] + (params.value[2] != null? params.value[2]: '') + "<br />";
                  return str;
                }
              },
              legend: {
                type: 'scroll',
                show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
                data: legendData
              },
              dataZoom: [{
                type: 'slider',
                orient: 'horizontal',
                bottom: 20,
                xAxisIndex: 0,
              }],
              grid: {
                left: 20,
                right: 0,
                top: 55,
                bottom: 60,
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
              },
              yAxis: yAxisOptions,
              series: seriesData
            };
            this.myChart.setOption(this.options, true)
          } else {
            this.$message.error(res.message);
          }
        })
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
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
  }
</style>