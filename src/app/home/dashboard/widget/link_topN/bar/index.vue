<template>
  <div class="barChart-container">
    <div class="item-selected">
      <span class="unit" v-if="settingData.graphProps.findIndex(p => p === 'showUnit') > -1">{{ targetUnit }}</span>
      <div class="item-wrapper">
        <hite-select
          :value="itemValue"
          :options="itemOptions"
          @change="handleItemChange"
        ></hite-select>
      </div>
    </div>
    <div ref="chart" style="width: 100%; height: calc(100% - 36px);"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="init"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js"
import { getArray, getObject } from "@/utils/index";

export default {
  name: 'barChart',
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
      isBeeper: false,
      colInfo: null,
      showNoData: false,
      showIndicatorItem: null,
      targetUnit: '',
      splitSign: ":::",
      dictionaryCache: {},
    }
  },
  computed: {
    itemOptions() {
      const showItemsArray = getArray(this.settingData.showItemsArray);
      const options = showItemsArray.map((item) => {
        const { label, indicatorName, name } = item;
        return {
          label,
          value: `${name}${this.splitSign}${indicatorName}`,
        }
      });

      return options;
    },
    itemValue() {
      const showIndicatorItem = getObject(this.showIndicatorItem);
      const { indicatorName, name } = showIndicatorItem;

      if (name && indicatorName) {
        return `${name}${this.splitSign}${indicatorName}`;
      } else {
        return "";
      }
    },
  },
  created() {
    this.dictionaryCache = this.$store.getters.dictionaryInfo
    const defaultIndicator = this.settingData.orderItem.split('#')[0]
    const defaultIndicatorItem = this.settingData.orderItem.split('#')[1]
    this.showIndicatorItem = this.settingData.showItemsArray.find(item => item.indicatorName == defaultIndicator && item.name == defaultIndicatorItem)
  },
  mounted() {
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
      widgetService.queryWidgetByName.call(this, 'link_topN', {
        resourceClass: this.settingData.resourceClass,
        resourceIds: this.settingData.resourceIds,
        config: this.settingData,
        linkIds: this.settingData.linkIds,
        showItems: {[this.showIndicatorItem.indicatorName]: this.showIndicatorItem.name},
        topN: this.settingData.topN,
        orderItem: this.showIndicatorItem.indicatorName + '#' + this.showIndicatorItem.name,
        orderType: this.settingData.orderType,
      }).then(res => {
        if (res.status == 200) {
          this.colInfo = res.data[0].extraColumn != null ? res.data[0].extraColumn[0] : null
          if (!this.$refs.chart) {
            return
          }
          if (!this.colInfo) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            this.targetUnit = ''
            return
          }
          this.targetUnit = this.colInfo.unit
          this.form = res.data[0].linkData != null && res.data[0].linkData.length > 0 ? res.data[0].linkData : null
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          const chartData = this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0)
          let minNonZero = 0
          for(let i = chartData.length -1; i >= 0; i--) {
            const extra = chartData[i].extraList.find(e => e.name == this.colInfo.name)
            if(extra.value && Number(extra.value) > 0) {
              minNonZero = Number(extra.value)
              break
            }
          }
          if(minNonZero > 0) {
            this.targetUnit = this.__getTargetUnit(minNonZero, this.colInfo.unit, this.showIndicatorItem.indicatorName, this.showIndicatorItem.name)
          }
          const seriesData = chartData.map(data => {
            const extra = data.extraList.find(e => e.name == this.colInfo.name)
            return {
              name: data.linkLabel,
              value: [data.linkId+"", extra.value],
              itemStyle: {
                color: '#2F8FFF'
              },
              label: {
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
                show: extra.value != 0 && this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
                formatter: params => {
                  if (params == null) {
                    return ''
                  }
                  if(this.targetUnit) {
                    return this.__tFormatTargetUnit({value: params.value[1], unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name, showUnit: false})
                  } else {
                    return this.__indicatoItemFormatUnit({value: params.value[1], unit: this.colInfo.unit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name})
                  }
                }
              }
            }
          })
          if (!seriesData || seriesData.length == 0) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          this.showNoData = false
          if (this.myChart == null || this.myChart.isDisposed()) {
            this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
          }
          const series = [{
            type: 'bar',
            label: {
              show: true,
              position: "inside",
            },
            data: seriesData
          }]
          this.options = {
            tooltip: {
              className: 'port-detail-tooltip',
              trigger: "axis",
              axisPointer: {
                lineStyle: {
                  color: this.$$theme == 'dark' ? "#555B67" : "#DEDEDE",
                  type: "solid",
                  width: 1,
                }
              },
              formatter: params => {
                if (params == null || params.length == 0) {
                  return ''
                }
                const param = params[0]
                if (param.value != null) {
                  if(this.targetUnit) {
                    return param.marker + param.name + ':' + this.__tFormatTargetUnit({value: param.value[1], unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name, showUnit: false})
                  } else {
                    return param.marker + param.name + ':' + this.__indicatoItemFormatUnit({value: param.value[1], unit: this.colInfo.unit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name})
                  }
                } else {
                  return param.marker + param.name
                }
              }
            },
            toolbox: {
              show: false
            },
            grid: {
              top: 20,
              left: 20,
              right: 20,
              bottom: 5,
            },
            xAxis: {
              type: 'category',
              // data: this.form.map(item => item.resourceLabel),
              data: this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
                return data.linkId
              }),
              axisLine: {
                "lineStyle": {
                  "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
                }
              },
              axisLabel: {
                width: 100,
                formatter: (param) => {
                  if(param == null || param === '') {
                    return ''
                  } else {
                    const item = this.form.find(item => item.linkId == param)
                    return item? item.linkLabel: ''
                  }
                },
                showMinLabel: true,
                showMaxLabel: true,
                // alignMinLabel: 'center',
                // alignMaxLabel: 'center',
                // padding: [20, 0, 0, 20],
                interval: 0,
                overflow: 'truncate',
                ellipsis: '...',
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
              },
            },
            yAxis: {
              type: 'value',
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
                  if(this.targetUnit) {
                    return this.__tFormatTargetUnit({value, unit: this.colInfo.unit, targetUnit: this.targetUnit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name, showUnit: false})
                  } else {
                    return this.__indicatoItemFormatUnit({value: value, unit: this.colInfo.unit, indicatorName: this.showIndicatorItem.indicatorName, itemName: this.showIndicatorItem.name})
                  }
                }
              }
            },
            series: series
          }
          this.myChart.setOption(this.options, true)
          this.isBeeper = true
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })

    },
    refreshSize() {
      this.myChart && this.myChart.resize()
    },
    handleItemChange(val) {
      const [name, indicatorName] = val.split(this.splitSign);

      this.showIndicatorItem = this.settingData.showItemsArray.find(item => item.indicatorName == indicatorName && item.name == name)
      this.init()
    },
  },
}
</script>

<style lang="scss" scoped>
.barChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;

  .item-selected {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px;
    .unit {
      color: var(--basic-font-color);
      font-size: 12px;
    }
    .item-wrapper {
      width: 150px;
      ::v-deep {
        .hite-select .el-input .el-input__inner {
          height: 22px;
          line-height: 20px;
        }
        .el-input__suffix {
          height: 20px;
          line-height: 20px;
        }
        .hite-select .el-input .el-select__caret {
          line-height: 20px;
        }
      }
    }

  }
}

</style>
