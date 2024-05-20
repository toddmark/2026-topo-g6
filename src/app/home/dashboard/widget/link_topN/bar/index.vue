<template>
  <div class="barChart-container">
    <div class="item-selected">
      <span class="unit" v-if="settingData.graphProps.findIndex(p => p === 'showUnit') > -1">{{ colInfo && colInfo.unit }}</span>
      <div class="item-wrapper">
        <span :class="{active: item.id == showIndicatorItem.id}" @click="itemChange(item)"
              v-for="item in settingData.showItemsArray" :key="item.id">{{ item.label }}</span>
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

export default {
  name: 'barChart',
  mixins: [onThemeChanged],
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
      showIndicatorItem: null
    }
  },
  created() {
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
            return
          }
          this.form = res.data[0].linkData != null && res.data[0].linkData.length > 0 ? res.data[0].linkData : null
          if (!this.form) {
            if (this.myChart) {
              this.myChart.dispose()
              this.myChart = null;
            }
            this.showNoData = true
            return
          }
          const seriesData = this.form.filter(item => item.extraList && item.extraList.length > 0 && item.extraList.findIndex(e => e.name == this.colInfo.name) >= 0).map(data => {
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
            data: seriesData
          }]
          this.options = {
            tooltip: {
              className: 'port-detail-tooltip',
              formatter(params) {
                if (params == null) {
                  return ''
                }
                if (params.value != null) {
                  return params.marker + params.name + ':' + params.value[1]
                } else {
                  return params.marker + params.name
                }
              }
            },
            toolbox: {
              show: false
            },
            grid: {
              top: 15,
              left: 20,
              right: 20,
              bottom: 10,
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
                color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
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
    itemChange(param) {
      this.showIndicatorItem = this.settingData.showItemsArray.find(item => item.indicatorName == param.indicatorName && item.name == param.name)
      this.init()
    }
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
    margin-top: 8px;
    margin-bottom: 4px;
    margin-right: 8px;
    margin-left: 20px;
    .unit {
      color: var(--basic-font-color);
      font-size: 12px;
    }
    .item-wrapper {
      span {
        font-size: 14px;
        height: 24px;
        text-align: center;
        line-height: 22px;
        padding: 0 4px;
        color: var(--basic-font-color);
        border: 1px solid var(--dashboard-widget-item-border);
        cursor: pointer;
  
        &:nth-child(n + 2) {
          margin-left: -1px;
        }
        &.active {
          position: relative;
          color: #39ADFF;
          border: 1px solid #39ADFF;
          z-index: 1;
        }
      }
    }

  }
}
</style>
