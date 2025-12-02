<template>
  <div class="lineChart-container">
    <template
      v-if="(lineTable == 'line' && form && form.length > 0) || (lineTable == 'table' && tableList && tableList.length > 0) ">
      <div ref="chart" class="line-chart" v-show="lineTable == 'line'" key="line"></div>
      <div class="wd-table-wrapper" key="table" v-show="lineTable == 'table'">
        <div class="table-header">
          <div class="front-sec">
            <hite-select v-model="itemId" :options="itemOptions" style="width: 100%;"
                         @change="itemIdChange"></hite-select>
            <!-- <hite-radio-group v-model="tableType" :type="'button'" :options="[{label: '归并值', value: '1'}, {label: '实际值', value: '2'}]" style="margin-left: 8px;" @change="tableTypeChange"></hite-radio-group> -->
          </div>
          <div class="behind-sec">
            <div class="time-selected">
              <span :class="{active: timeSelected == '24h'}" title="近24小时" @click="tableTimeChange(1)">24h</span>
              <span :class="{active: timeSelected == '3d'}" title="近3天" @click="tableTimeChange(3)">3d</span>
              <span :class="{active: timeSelected == '7d'}" title="近7天" @click="tableTimeChange(7)">7d</span>
              <span :class="{active: timeSelected == '30d'}" title="近30天" @click="tableTimeChange(30)">30d</span>
            </div>
            <img src="@static/images/widget/wd-performance-line.svg" title="折线图" style="width: 32px; height: 32px; cursor: pointer;"
                 alt="折线" @click="changeToChart">
          </div>
        </div>
        <div class="wd-table-content" ref="wd-table-content">
          <el-tabs type="card" class="value-table" v-model="tableType" @tab-click="tableTypeChange">
            <el-tab-pane label="归并值" name="1">
              <hite-static-table
                :value="pageCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize)"
                :config="tableConfig"
                @sortChange="sortChange"
                v-if="showTable && tableType == '1'"
              >
              </hite-static-table>
            </el-tab-pane>
            <el-tab-pane label="实际值" name="2">
              <hite-static-table
                :value="pageCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize)"
                :config="tableConfig"
                @sortChange="sortChange"
                v-if="showTable && tableType == '2'"
              >
              </hite-static-table>
            </el-tab-pane>
          </el-tabs>
        </div>
        <div class="pagination" v-show="pageCopy.length / tableConfig.pageSize > 1">
          <el-pagination
            @size-change="multiHandleSizeChange"
            @current-change="multiHandleCurrentChange"
            :current-page.sync="tableConfig.pageNum"
            small
            :page-sizes="pageSizes"
            :page-size="tableConfig.pageSize"
            layout="total, sizes, prev, pager, next"
            :total="tableConfig.total"
            popper-class="select_bottom"
          >
          </el-pagination>
        </div>
      </div>
    </template>
    <no-data
      v-if="isBeeper && !((lineTable == 'line' && form && form.length > 0) || (lineTable == 'table' && tableList && tableList.length > 0))"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="beeperRepait"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import widgetService from '@/api/home/widget/widgetService.js';
import utils from '@/utils/utils.js'
import { timeoutPromise, getArray, copyObject, getObject } from "@/utils/index.js";
import errNotice from "@/app/home/components/err-notice/index.vue"
import {pageSizes} from '@/app/home/common/index.js'
import noData from "@/app/home/components/no-data"
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js"
import {
  getYAxisInterval,
  getYAxisTopValue,
  isListHasDecimal,
} from "./utils/index";

export default {
  name: 'PerformanceLineChart',
  mixins: [onThemeChanged, formatTargetUnit],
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
      beginTime: null,
      endTime: null,
      timeSelected: '',
      lineTable: 'line',
      lineTableLock: false,
      itemId: null,
      itemOptions: [],
      tableType: '1',
      tableConfig: {
        selectMode: false,
        columns: [
          {name: "time", label: "时间", type: Date, width: 180, widthFixed: true},
          {name: "value", label: "值", width: 100},
        ],
        tableHeight: undefined,
        sort: {column: 'time', order: 'asc'},
        showIndex: true,
        pageNum: 1,
        pageSize: 10,
      },
      tableList: [],
      page: [],
      pageCopy: [],
      showTable: true,
      isBeeper: false,
      pageSizes: pageSizes,
    }
  },
  mounted() {
    this.getTimeRangeTime(this.settingData)
    if (this.settingData.timeRange == '1') {
      this.timeSelected = '24h'
    } else if (this.settingData.timeRange == '3') {
      this.timeSelected = '3d'
    } else if (this.settingData.timeRange == '7') {
      this.timeSelected = '7d'
    } else if (this.settingData.timeRange == '30') {
      this.timeSelected = '30d'
    }
    this.init()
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
        beginTime: this.beginTime,
        endTime: this.endTime,
        config: this.settingData,
        indicatorParams: this.settingData.indicatorPageSelected.map(item => ({
          relateResourceId: this.settingData.relateResourceId,
          relateResourceClass: this.settingData.relateResourceClass,
          resourceClass: item.resourceClass,
          resourceId: item.resourceId,
          name: item.indicatorName,
          itemName: item.itemName,
          alias: item.alias,
          unit: item.unit,
          key: item.key,
          config: item.config
        }))
      }).then(async (res) => {
        if (res.status == 200) {
          this.form = res.data[0].list
          if (!this.form || this.form.length === 0) {
            return
          }

          const list = this.setStartData({ list: this.form });

          // 等待dom渲染完成
          await timeoutPromise();
          const isHasDecimal = isListHasDecimal({ list });
          const legendWidth = ((this.$refs.chart?.offsetWidth ||  730) - 400) > 50? (this.$refs.chart?.offsetWidth ||  730) - 400: 50
          let xAxisArr = []
          const yAxisOptions = []
          const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
          const legendData = []
          const seriesData = []

          const unitIndxObj = {}
          let unitIndx = 0
          this.itemOptions = []
          list.forEach((item, index) => {
            this.$set(item, 'itemId', index)
            let alias = ''
            if (JSON.parse(item.config).alias != null && JSON.parse(item.config).alias != '') {
              alias = JSON.parse(item.config).alias
            } else {
              if (JSON.parse(item.config).key != null && JSON.parse(item.config).key != '') {
                alias = '[' + item.resourceLabel + '][' + item.indicatorLabel + '][' + item.indicatorItemLabel + '][' + item.key + ']'
              } else {
                alias = '[' + item.resourceLabel + '][' + item.indicatorLabel + '][' + item.indicatorItemLabel + ']'
              }
            }
            this.$set(item, 'alias', alias)
            this.itemOptions.push({
              label: item.alias,
              value: item.itemId
            })
            if (item.unit === '%') {
              leftYAxisIndexs.push(index)
              if (unitIndxObj['%'] == null) {
                unitIndxObj['%'] = unitIndx
              }
            }
            legendData.push({
              name: item.alias,
              // 强制设置图形为圆。
              icon: 'circle',
            })
            item.data && item.data.length > 0 && item.data.forEach(im => {
              xAxisArr.push(im.time)
            })
          })
          this.itemOptions.length > 0 && (this.itemId = this.itemOptions[0].value)
          if (leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
            const unit = list[0].unit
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

            for (let i = 1; i < list.length; i++) {
              if (unit == null || unit == '') {
                if (list[i].unit == null || list[i].unit == '') {
                  leftYAxisIndexs.push(i)
                  unitIndxObj['no-unit'] = i
                }
              } else {
                if (list[i].unit == unit) {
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
          let min = 0
          for (let idx of leftYAxisIndexs) {
            list[idx].data.forEach(d => {
              if (max < d.value) {
                max = d.value
              }
              if(min > d.value) {
                min = d.value
              }
            })
          }
          if(min == 0 && max == 0) {
            max = 1
          }
          const targetUnit = this.__getTargetUnit(Math.max(Math.abs(max), Math.abs(min)), list[leftYAxisIndexs[0]].unit, list[leftYAxisIndexs[0]].indicatorName, list[leftYAxisIndexs[0]].indicatorItemName)
          yAxisOptions.push({
            type: 'value',
            interval: getYAxisInterval({max, min, isHasDecimal}),
            splitNumber: 5,
            min: min,
            max: getYAxisTopValue({max, min, isHasDecimal}),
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
                if(targetUnit) {
                  const fixed = this.__getDecimalPlaces({num: value})
                  return this.__tFormatTargetUnit({value: value, unit: list[leftYAxisIndexs[0]].unit, targetUnit: targetUnit, fixed, indicatorName: list[leftYAxisIndexs[0]].indicatorName, itemName: list[leftYAxisIndexs[0]].indicatorItemName })
                } else {
                  return this.__indicatoItemFormatUnit({value: value, unit: list[leftYAxisIndexs[0]].unit, indicatorName: list[leftYAxisIndexs[0]].indicatorName, itemName: list[leftYAxisIndexs[0]].indicatorItemName})
                }
              }
            }
          })
          leftYAxisIndexs.forEach(i => {
            const lineData = list[i].data.map(item => ({
              value: [item.time, item.value, list[i].unit, list[i].indicatorName, list[i].indicatorItemName],
            }))
            let linearY = -1
            if(lineData.find(ld => ld.value[1] > 0)) {
              linearY = 1
            }
            seriesData.push({
              type: 'line',
              name: list[i].alias,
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
                  y: linearY < 0? 1: 0,
                  x2: 0,
                  y2: linearY > 0? 1: 0,
                  colorStops: [{
                    offset: 0, color: this.toColorRgba(this.$$colors[i], 0.3) // 0% 处的颜色
                  }, {
                    offset: 1, color: this.toColorRgba(this.$$colors[i], 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              emphasis: {
                focus: "none",
              },
              data: lineData
            })
          })

          if (list.length > leftYAxisIndexs.length) {
            let unitMaxObj = {}
            let unitMinObj = {}
            list.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) { // 没有单位
                  unitMaxObj['no-unit'] = {value: 0}
                  unitMinObj['no-unit'] = {value: 0}
                  item.data.forEach(d => {
                    if (unitMaxObj['no-unit'] == null) {
                      unitMaxObj['no-unit'] = {value: d.value}
                      unitMinObj['no-unit'] = {value: d.value}
                    } else {
                      if (unitMaxObj['no-unit'].value < d.value) {
                        unitMaxObj['no-unit'] = {value: d.value}
                      }
                      if (unitMinObj['no-unit'].value > d.value) {
                        unitMinObj['no-unit'] = {value: d.value}
                      }
                    }
                  })
                } else {
                  unitMaxObj[item.unit] = unitMaxObj[item.unit] || {
                    value: 0,
                    indicatorName: item.indicatorName,
                    indicatorItemName: item.indicatorItemName
                  }
                  unitMinObj[item.unit] = unitMinObj[item.unit] || {
                    value: 0,
                    indicatorName: item.indicatorName,
                    indicatorItemName: item.indicatorItemName
                  }

                  item.data.forEach(d => {
                    if (unitMaxObj[item.unit] == null) {
                      unitMaxObj[item.unit] = {value: d.value}
                      unitMinObj[item.unit] = {value: d.value}
                    } else {
                      if (unitMaxObj[item.unit].value < d.value) {
                        unitMaxObj[item.unit] = {value: d.value}
                      }
                      if (unitMinObj[item.unit].value > d.value) {
                        unitMinObj[item.unit] = {value: d.value}
                      }
                    }
                  })
                }
              }
            })
            for(let [key, valObj] of Object.entries(unitMaxObj)) {
              if(valObj.value === 0 && unitMinObj[key].value === 0) {
                unitMaxObj[key].value = 1
              }
              unitMaxObj[key].targetUnit = this.__getTargetUnit(Math.max(Math.abs(unitMaxObj[key].value), Math.abs(unitMinObj[key].value)), key, unitMaxObj[key].indicatorName, unitMaxObj[key].indicatorItemName)
            }
            list.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  if (unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      interval: getYAxisInterval({
                        max: unitMaxObj["no-unit"].value,
                        min: unitMinObj["no-unit"].value,
                        isHasDecimal,
                      }),
                      splitNumber: 5,
                      min: unitMinObj['no-unit'].value,
                      max: getYAxisTopValue({
                        max: unitMaxObj["no-unit"].value,
                        min: unitMinObj["no-unit"].value,
                        isHasDecimal,
                      }),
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
                          return this.__tFormatUnit({value: value, unit: item.unit})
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
                      interval: getYAxisInterval({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
                      splitNumber: 5,
                      min: unitMinObj[item.unit].value,
                      max: getYAxisTopValue({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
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
                          const targetUnit = unitMaxObj[item.unit].targetUnit
                          if(targetUnit) {
                            const fixed = this.__getDecimalPlaces({num: value})
                            return this.__tFormatTargetUnit({value: value, unit: item.unit, targetUnit: targetUnit, fixed, indicatorName: unitMaxObj[item.unit].indicatorName, itemName: unitMaxObj[item.unit].indicatorItemName})
                          } else {
                            return this.__indicatoItemFormatUnit({value: value, unit: item.unit, indicatorName: unitMaxObj[item.unit].indicatorName, itemName: unitMaxObj[item.unit].indicatorItemName})
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                }
                const lineData = item.data.map(im => ({
                  value: [im.time, im.value, item.unit, item.indicatorName, item.indicatorItemName],
                }))
                let linearY = -1
                if(lineData.find(ld => ld.value[1] > 0)) {
                  linearY = 1
                }
                seriesData.push({
                  type: 'line',
                  name: item.alias,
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
                      y: linearY < 0? 1: 0,
                      x2: 0,
                      y2: linearY > 0? 1: 0,
                      colorStops: [{
                        offset: 0, color: this.toColorRgba(this.$$colors[index], 0.3) // 0% 处的颜色
                      }, {
                        offset: 1, color: this.toColorRgba(this.$$colors[index], 0) // 100% 处的颜色
                      }],
                      global: false // 缺省为 false
                    }
                  },
                  emphasis: {
                    focus: "none",
                  },
                  data: lineData,
                })
              }
            })
          }
          this.options = {
            toolbox: {
              itemGap: 0,
              itemSize: 32,
              showTitle: false,
              right: 14,
              feature: {
                my24h: {
                  show: true,
                  title: '近24小时',
                  icon: this.timeSelected == '24h' ? 'image://static/images/widget/wd-performance-24h-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-24h-dark.svg' : 'image://static/images/widget/wd-performance-24h-light.svg',
                  onclick: () => {
                    this.timeSelected = '24h'
                    this.getTimeRangeTime({timeRange: '1'})
                    this.repaintChart()
                  }
                },
                my3d: {
                  show: true,
                  title: '近3天',
                  icon: this.timeSelected == '3d' ? 'image://static/images/widget/wd-performance-3d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-3d-dark.svg' : 'image://static/images/widget/wd-performance-3d-light.svg',
                  onclick: () => {
                    this.timeSelected = '3d'
                    this.getTimeRangeTime({timeRange: '3'})
                    this.repaintChart()
                  }
                },
                my7d: {
                  show: true,
                  title: '近7天',
                  icon: this.timeSelected == '7d' ? 'image://static/images/widget/wd-performance-7d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-7d-dark.svg' : 'image://static/images/widget/wd-performance-7d-light.svg',
                  onclick: () => {
                    this.timeSelected = '7d'
                    this.getTimeRangeTime({timeRange: '7'})
                    this.repaintChart()
                  }
                },
                my30d: {
                  show: true,
                  title: '近30天',
                  icon: this.timeSelected == '30d' ? 'image://static/images/widget/wd-performance-30d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-30d-dark.svg' : 'image://static/images/widget/wd-performance-30d-light.svg',
                  onclick: () => {
                    this.timeSelected = '30d'
                    this.getTimeRangeTime({timeRange: '30'})
                    this.repaintChart()
                  }
                },
                myTableLine: {
                  show: true,
                  title: '表格面板',
                  icon: 'image://static/images/widget/wd-performance-table.svg',
                  onclick: () => {
                    if (this.lineTableLock) {
                      return
                    }
                    this.lineTableLock = true
                    this.tableType = '1'
                    this.tableList = this.form
                    this.genTableData()
                    this.lineTable = 'table'
                    this.$nextTick(() => {
                      this.lineTableLock = false
                    })
                  }
                }
              },
              tooltip: { // 和 option.tooltip 的配置项相同
                  show: true,
                  formatter: function (param) {
                      return param.title; // 自定义的 DOM 结构
                  },
              }
            },
            tooltip: {
              show: true,
              trigger: 'axis',
              className: 'port-detail-tooltip',
              formatter: params => {
                if (params == null || params.length == 0) {
                  return ''
                }
                let str = ''
                params.forEach(param => {
                  if(param.value[1] != null) {
                    const fixed = this.__getDecimalPlaces({num: param.value[1]})
                    str += param.marker + this.__tFormatTargetUnit({value: param.value[1], unit: param.value[2], fixed, indicatorName: param.value[3], itemName: param.value[4]}) + "<br />";
                  }
                })
                if(str) {
                  str = utils.timestampToString(params[0].value[0], 'MM-dd HH:mm') + "<br />" + str;
                }
                return str;
              }
            },
            legend: {
              type: 'scroll',
              // right: 150,
              padding: [5, 180],
              show: true,
              data: legendData,
              tooltip: {
                show: true,
                position: 'bottom',
                // position: 'inside'
              },
              pageTextStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                width: legendWidth,
                overflow: 'truncate'
              },
              // 翻页按钮颜色
              pageIconColor: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              // 翻页按钮不激活的颜色
              pageIconInactiveColor: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE",
            },
            dataZoom: [{
              type: 'slider',
              orient: 'horizontal',
              bottom: 15,
              height: 20,
              xAxisIndex: 0,
              // showDetail: false,
              labelFormatter: params => {
                let str = utils.timestampToString(params, 'MM-dd HH:mm').replace(' ', '\n')
                return str
              },
              textStyle: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
              }
            }],
            grid: {
              left: 20,
              right: 50,
              top: 60,
              bottom: 40,
            },
            xAxis: {
              type: 'time',
              boundaryGap: false,
              data: xAxisArr,
              min: this.beginTime,
              max: this.endTime,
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
          this.$nextTick(() => {
            if (this.$refs.chart) {
              this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
              this.myChart.setOption(this.options, true)
              this.isBeeper = true
            }
          })
        } else {
          this.$refs.errNotice && this.$refs.errNotice.open(res.message)
        }
      })
    },
    repaintChart() {
      return widgetService.queryWidgetByName.call(this, 'performance', {
        beginTime: this.beginTime,
        endTime: this.endTime,
        config: this.settingData,
        indicatorParams: this.settingData.indicatorPageSelected.map(item => ({
          relateResourceId: this.settingData.relateResourceId,
          relateResourceClass: this.settingData.relateResourceClass,
          resourceClass: item.resourceClass,
          resourceId: item.resourceId,
          name: item.indicatorName,
          itemName: item.itemName,
          alias: item.alias,
          unit: item.unit,
          key: item.key,
          config: item.config
        }))
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0].list
          if (!this.form || this.form.length === 0) {
            return
          }

          const list = this.setStartData({ list: this.form });
          const isHasDecimal = isListHasDecimal({ list: list });
          const legendWidth = ((this.$refs.chart?.offsetWidth ||  730) - 400) > 50? (this.$refs.chart?.offsetWidth ||  730) - 400: 50
          let xAxisArr = []
          const yAxisOptions = []
          const leftYAxisIndexs = [] //放在左侧Y轴的序列索引
          const legendData = []
          const seriesData = []

          const unitIndxObj = {}
          let unitIndx = 0
          this.itemOptions = []
          list.forEach((item, index) => {
            this.$set(item, 'itemId', index)
            let alias = ''
            if (JSON.parse(item.config).alias != null && JSON.parse(item.config).alias != '') {
              alias = JSON.parse(item.config).alias
            } else {
              if (JSON.parse(item.config).key != null && JSON.parse(item.config).key != '') {
                alias = '[' + item.resourceLabel + '][' + item.indicatorLabel + '][' + item.indicatorItemLabel + '][' + item.key + ']'
              } else {
                alias = '[' + item.resourceLabel + '][' + item.indicatorLabel + '][' + item.indicatorItemLabel + ']'
              }
            }
            this.$set(item, 'alias', alias)
            this.itemOptions.push({
              label: item.alias,
              value: item.itemId
            })
            if (item.unit === '%') {
              leftYAxisIndexs.push(index)
              if (unitIndxObj['%'] == null) {
                unitIndxObj['%'] = unitIndx
              }
            }
            legendData.push({
              name: item.alias,
              // 强制设置图形为圆。
              icon: 'circle',
            })
            item.data && item.data.length > 0 && item.data.forEach(im => {
              xAxisArr.push(im.time)
            })
          })
          this.itemOptions.length > 0 && (this.itemId = this.itemOptions[0].value)
          if (leftYAxisIndexs.length === 0) { // 如果leftYAxisIndexs为空，说明没有指标的单位为%，则取第一个索引放左侧Y轴
            const unit = list[0].unit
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

            for (let i = 1; i < list.length; i++) {
              if (unit == null || unit == '') {
                if (list[i].unit == null || list[i].unit == '') {
                  leftYAxisIndexs.push(i)
                  unitIndxObj['no-unit'] = i
                }
              } else {
                if (list[i].unit == unit) {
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
          let min = 0
          for (let idx of leftYAxisIndexs) {
            list[idx].data.forEach(d => {
              if (max < d.value) {
                max = d.value
              }
              if(min > d.value) {
                min = d.value
              }
            })
          }

          if(min == 0 && max == 0) {
            max = 1
          }
          const targetUnit = this.__getTargetUnit(Math.max(Math.abs(max), Math.abs(min)), list[leftYAxisIndexs[0]].unit)
          yAxisOptions.push({
            type: 'value',
            interval: getYAxisInterval({max, min, isHasDecimal}),
            splitNumber: 5,
            min: min,
            max: getYAxisTopValue({max, min, isHasDecimal}),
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
                if(targetUnit) {
                  const fixed = this.__getDecimalPlaces({num: value})
                  return this.__tFormatTargetUnit({value: value, unit: list[leftYAxisIndexs[0]].unit, targetUnit: targetUnit, fixed, indicatorName: list[leftYAxisIndexs[0]].indicatorName, itemName: list[leftYAxisIndexs[0]].indicatorItemName})
                } else {
                  return this.__indicatoItemFormatUnit({value: value, unit: list[leftYAxisIndexs[0]].unit, indicatorName: list[leftYAxisIndexs[0]].indicatorName, itemName: list[leftYAxisIndexs[0]].indicatorItemName})
                }
              }
            }
          })
          leftYAxisIndexs.forEach(i => {
            const lineData = list[i].data.map(im => ({
              value: [im.time, im.value, list[i].unit, list[i].indicatorName, list[i].indicatorItemName],
            }))
            let linearY = -1
            if(lineData.find(ld => ld.value[1] > 0)) {
              linearY = 1
            }
            seriesData.push({
              type: 'line',
              name: list[i].alias,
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
                  y: linearY < 0? 1: 0,
                  x2: 0,
                  y2: linearY > 0? 1: 0,
                  colorStops: [{
                    offset: 0, color: this.toColorRgba(this.$$colors[i], 0.3) // 0% 处的颜色
                  }, {
                    offset: 1, color: this.toColorRgba(this.$$colors[i], 0) // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              },
              emphasis: {
                focus: "none",
              },
              data: lineData,
            })
          })
          if (list.length > leftYAxisIndexs.length) {
            let unitMaxObj = {}
            let unitMinObj = {}
            list.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  unitMaxObj['no-unit'] = {value: 0}
                  unitMinObj['no-unit'] = {value: 0}
                  item.data.forEach(d => {
                    if (unitMaxObj['no-unit'] == null) {
                      unitMaxObj['no-unit'] = {value: d.value}
                      unitMinObj['no-unit'] = {value: d.value}
                    } else {
                      if (unitMaxObj['no-unit'].value < d.value) {
                        unitMaxObj['no-unit'] = {value: d.value}
                      }
                      if (unitMinObj['no-unit'].value > d.value) {
                        unitMinObj['no-unit'] = {value: d.value}
                      }
                    }
                  })
                } else {
                  unitMaxObj[item.unit] = {
                    value: 0,
                    indicatorName: item.indicatorName,
                    indicatorItemName: item.indicatorItemName
                  }
                  unitMinObj[item.unit] = {
                    value: 0,
                    indicatorName: item.indicatorName,
                    indicatorItemName: item.indicatorItemName
                  }
                  item.data.forEach(d => {
                    if (unitMaxObj[item.unit] == null) {
                      unitMaxObj[item.unit] = {value: d.value}
                      unitMinObj[item.unit] = {value: d.value}
                    } else {
                      if (unitMaxObj[item.unit].value < d.value) {
                        unitMaxObj[item.unit] = {value: d.value}
                      }
                      if (unitMinObj[item.unit].value > d.value) {
                        unitMinObj[item.unit] = {value: d.value}
                      }
                    }
                  })
                }
              }
            })
            for(let [key, valObj] of Object.entries(unitMaxObj)) {
              if(valObj.value === 0 && unitMinObj[key].value === 0) {
                unitMaxObj[key].value = 1
              }
              unitMaxObj[key].targetUnit = this.__getTargetUnit(Math.max(Math.abs(unitMaxObj[key].value), Math.abs(unitMinObj[key].value)), key, unitMaxObj[key].indicatorName, unitMaxObj[key].indicatorItemName)
            }
            list.forEach((item, index) => {
              if (!leftYAxisIndexs.includes(index)) {
                if ((item.unit == null || item.unit == '')) {
                  if (unitIndxObj['no-unit'] == null) {
                    unitIndxObj['no-unit'] = unitIndx
                    yAxisOptions.push({
                      type: 'value',
                      interval: getYAxisInterval({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
                      splitNumber: 5,
                      min: unitMinObj['no-unit'].value,
                      max: getYAxisTopValue({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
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
                          return this.__tFormatUnit({value: value, unit: item.unit})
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
                      interval: getYAxisInterval({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
                      splitNumber: 5,
                      min: unitMinObj[item.unit].value,
                      max: getYAxisTopValue({
                        max: unitMaxObj[item.unit].value,
                        min: unitMinObj[item.unit].value,
                        isHasDecimal,
                      }),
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
                          const targetUnit = unitMaxObj[item.unit].targetUnit
                          if(targetUnit) {
                            const fixed = this.__getDecimalPlaces({num: value})
                            return this.__tFormatTargetUnit({value: value, unit: item.unit, targetUnit: targetUnit, fixed, indicatorName: unitMaxObj[item.unit].indicatorName, itemName: unitMaxObj[item.unit].indicatorItemName})
                          } else {
                            return this.__indicatoItemFormatUnit({value: value, unit: item.unit, indicatorName: unitMaxObj[item.unit].indicatorName, itemName: unitMaxObj[item.unit].indicatorItemName})
                          }
                        }
                      }
                    })
                    unitIndx++
                  }
                }
                const lineData = item.data.map(im => ({
                  value: [im.time, im.value, item.unit, item.indicatorName, item.indicatorItemName],
                }))
                let linearY = -1
                if(lineData.find(ld => ld.value[1] > 0)) {
                  linearY = 1
                }
                seriesData.push({
                  type: 'line',
                  name: item.alias,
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
                      y: linearY < 0? 1: 0,
                      x2: 0,
                      y2: linearY > 0? 1: 0,
                      colorStops: [{
                        offset: 0, color: this.toColorRgba(this.$$colors[index], 0.3) // 0% 处的颜色
                      }, {
                        offset: 1, color: this.toColorRgba(this.$$colors[index], 0) // 100% 处的颜色
                      }],
                      global: false // 缺省为 false
                    }
                  },
                  emphasis: {
                    focus: "none",
                  },
                  data: lineData,
                })
              }
            })
          }
          this.options.toolbox.feature = {
            my24h: {
              show: true,
              title: '近24小时',
              icon: this.timeSelected == '24h' ? 'image://static/images/widget/wd-performance-24h-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-24h-dark.svg' : 'image://static/images/widget/wd-performance-24h-light.svg',
              onclick: () => {
                this.timeSelected = '24h'
                this.getTimeRangeTime({timeRange: '1'})
                this.repaintChart()
              }
            },
            my3d: {
              show: true,
              title: '近3天',
              icon: this.timeSelected == '3d' ? 'image://static/images/widget/wd-performance-3d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-3d-dark.svg' : 'image://static/images/widget/wd-performance-3d-light.svg',
              onclick: () => {
                this.timeSelected = '3d'
                this.getTimeRangeTime({timeRange: '3'})
                this.repaintChart()
              }
            },
            my7d: {
              show: true,
              title: '近7天',
              icon: this.timeSelected == '7d' ? 'image://static/images/widget/wd-performance-7d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-7d-dark.svg' : 'image://static/images/widget/wd-performance-7d-light.svg',
              onclick: () => {
                this.timeSelected = '7d'
                this.getTimeRangeTime({timeRange: '7'})
                this.repaintChart()
              }
            },
            my30d: {
              show: true,
              title: '近30天',
              icon: this.timeSelected == '30d' ? 'image://static/images/widget/wd-performance-30d-active.svg' : this.$$theme == 'dark' ? 'image://static/images/widget/wd-performance-30d-dark.svg' : 'image://static/images/widget/wd-performance-30d-light.svg',
              onclick: () => {
                this.timeSelected = '30d'
                this.getTimeRangeTime({timeRange: '30'})
                this.repaintChart()
              }
            },
            myTableLine: {
              show: true,
              title: '表格',
              icon: 'image://static/images/widget/wd-performance-table.svg',
              onclick: () => {
                if (this.lineTableLock) {
                  return
                }
                this.lineTableLock = true
                this.tableType = '1'
                this.tableList = this.form
                this.genTableData()
                this.lineTable = 'table'
                this.$nextTick(() => {
                  this.lineTableLock = false
                })
              }
            }
          }
          this.options.legend.data = legendData
          this.options.legend.textStyle.width = legendWidth
          this.options.xAxis.min = this.beginTime
          this.options.xAxis.max = this.endTime
          this.options.xAxis.data = xAxisArr
          this.options.yAxis = yAxisOptions
          this.options.series = seriesData
          this.$nextTick(() => {
            this.myChart.setOption(this.options, true)
          })
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    setStartData(args = {}) {
      const list = copyObject(getArray(args.list));
      const polyfillList = list.map(item => {
        const data = getArray(item.data);
        const firstItemInData = getObject(data[0]);
        const { time, value } = firstItemInData;
        const { beginTime } = this;

        if (time && time < beginTime && this.__isNotEmpty(value)) {
          item.data[0].time = beginTime;
        }

        return item;
      })

      return polyfillList;
    },
    changeToChart() {
      if (this.lineTableLock) {
        return
      }
      this.lineTableLock = true
      this.lineTable = 'line'
      this.repaintChart().then(() => {
        this.lineTableLock = false
        this.refreshSize()
      }).catch(err => {
        this.lineTableLock = false
      })
    },
    repaintTable() {
      widgetService.queryWidgetByName.call(this, this.tableType == '2' ? 'performance_actual' : 'performance', {
        beginTime: this.beginTime,
        endTime: this.endTime,
        config: this.settingData,
        indicatorParams: this.settingData.indicatorPageSelected.map(item => ({
          relateResourceId: this.settingData.relateResourceId,
          relateResourceClass: this.settingData.relateResourceClass,
          resourceClass: item.resourceClass,
          resourceId: item.resourceId,
          name: item.indicatorName,
          itemName: item.itemName,
          alias: item.alias,
          unit: item.unit,
          key: item.key,
          config: item.config
        }))
      }).then(res => {
        if (res.status == 200) {
          this.tableList = res.data[0].list
          this.genTableData()
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    tableTypeChange(type) {
      this.tableConfig.pageNum = 1
      this.repaintTable()
    },
    itemIdChange() {
      this.genTableData()
    },
    beeperRepait() {
      if (this.lineTable == 'line') {
        this.repaintChart()
      } else {
        this.repaintTable()
      }
    },
    genTableData() {
      this.showTable = false
      if (!this.tableList || this.tableList.length === 0 || this.itemId == null) {
        this.page = []
        this.pageCopy = []
        this.tableConfig.columns[1].label = "值"
        this.tableConfig.total = 0
        this.tableConfig.sort = {}
        return
      }
      this.tableList.forEach((item, index) => {
        this.$set(item, 'itemId', index)
      })
      for (let item of this.tableList) {
        if (item.itemId == this.itemId) {
          this.page = item.data
          this.pageCopy = JSON.parse(JSON.stringify(this.page))
          this.tableConfig.columns[1].label = (item.unit != null && item.unit != '') ? '值(' + item.unit + ')' : '值'
          this.tableConfig.total = this.page.length
          // this.orderPage('value', 'asc')
          break
        }
      }
      this.$nextTick(() => {
        if (this.$refs['wd-table-content']) {
          const tableHeight = this.$refs['wd-table-content'].clientHeight
          this.tableConfig.tableHeight = tableHeight - 33
        }
        this.showTable = true
      })
    },
    sortChange(sort) {
      if (!sort) {
        return
      }
      this.orderPage(sort.column, sort.order)
    },
    orderPage(orderColName, orderRank) {
      if (this.pageCopy.length > 0) {
        this.pageCopy.sort((a, b) => {
          if (orderRank === 'desc') {
            if (Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + '').localeCompare(a[orderColName] + '')
            } else {
              return b[orderColName] - a[orderColName]
            }
          } else {
            if (Number.isNaN(Number(a[orderColName]))) {
              return (a[orderColName] + '').localeCompare(b[orderColName] + '')
            } else {
              return a[orderColName] - b[orderColName]
            }
          }
        })
      }
    },
    multiHandleSizeChange(val) {
      this.tableConfig.pageSize = val;
      this.tableConfig.pageNum = 1;
    },
    multiHandleCurrentChange(val) {
      this.tableConfig.pageNum = val
    },
    tableTimeChange(v) {
      if (v == 1) {
        this.timeSelected = '24h'
        this.getTimeRangeTime({timeRange: '1'})
      } else if (v == 3) {
        this.timeSelected = '3d'
        this.getTimeRangeTime({timeRange: '3'})
      } else if (v == 7) {
        this.timeSelected = '7d'
        this.getTimeRangeTime({timeRange: '7'})
      } else {
        this.timeSelected = '30d'
        this.getTimeRangeTime({timeRange: '30'})
      }
      this.repaintTable()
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
      if (settingData.timeRange === '1') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '3') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 3
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '7') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 7
        this.endTime = times.getTime()
      } else if (settingData.timeRange === '30') {
        const times = new Date()
        this.beginTime = times.getTime() - 86400000 * 30
        this.endTime = times.getTime()
      } else if (settingData.timeRange === 'custom') {
        this.beginTime = new Date(settingData.dateTimeRange[0]).getTime()
        this.endTime = new Date(settingData.dateTimeRange[1]).getTime()
      } else if (settingData.timeRange === 'few') {
        const times = new Date()
        this.beginTime = times.getTime() - 3600000 * settingData.fewHours
        this.endTime = times.getTime()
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
    refreshSize() {
      if(this.lineTable == 'line') {
        this.myChart && this.myChart.resize()
      } else if(this.lineTable == 'table') {
        this.$nextTick(() => {
          if (this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight - 33
          }
        })
      }
    },
  }
}
</script>

<style lang="scss" scoped>
.lineChart-container {
  width: 100%;
  // min-width: 410px;
  height: 100%;
  overflow: auto;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 3px;
  padding-bottom: 3px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;

  .line-chart {
    width: 100%;
    min-width: 410px;
    height: 100%;
  }

  .wd-table-wrapper {
    display: flex;
    flex-direction: column;
    position: relative;
    height: 100%;
    min-width: 480px;

    .table-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 3px;

      .front-sec {
        flex: 1;
        margin-right: 20px;
        // padding-left: 8px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
      }

      .behind-sec {
        display: flex;
        align-items: center;
        width: 157px;
        margin-right: 20px;

        .time-selected {
          display: flex;
          align-items: center;
          justify-content: flex-start;

          span {
            font-size: 14px;
            width: 32px;
            height: 24px;
            text-align: center;
            line-height: 22px;
            color: var(--basic-font-color);
            border: 1px solid var(--dashboard-widget-item-border);

            &:nth-child(n + 2) {
              margin-left: -1px;
            }

            cursor: pointer;

            &.active {
              color: #39ADFF;
              border: 1px solid #39ADFF;
              z-index: 1;
            }
          }
        }
      }
    }

    .wd-table-content {
      flex: 1;
      overflow: hidden;

      ::v-deep .static-table-container .static-table-wrapper {
        border: 0 none;

        &::before {
          height: 0;
        }

        &::after {
          width: 0;
        }
      }

      ::v-deep .el-tabs {
        &.value-table {
          &.el-tabs--top {
            .el-tabs__header {
              margin-bottom: 0;
              border-bottom: 0 none;

              .el-tabs__item {
                border-bottom: 0 none;
              }
            }

            .el-tabs__content {
              border: 1px solid var(--el-collapse-item-border-color);
              // border-top: 0 none;
              min-height: 40px;
            }
          }
        }
      }
    }
  }
}
</style>
