<template>
  <div>
    <!-- -->
    <div class="widget-item">
      <div class="widget-item-header">
        <div class="title">AP统计TOP10</div>
      </div>
      <div class="widget-item-body">
        <div class="barChart-container">
          <div class="item-selected"><span class="unit">%</span>
            <div class="item-wrapper">
              <span :class="{ 'active': item.value == showIndicatorItem }" v-for="item in showItemsArray"
                @click="itemChange(item.value)">
                {{ item.name }}
              </span>
            </div>
          </div>
          <div ref="chart" style="width: 100%; height: 240px;"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import wlanService from '@/api/monitor/wlanService';

export default {
  name: 'apstatistic',
  mixins: [onThemeChanged],
  data() {
    return {
      myChart: null,
      options: null,
      showIndicatorItem: 0,
      showItemsArray: [{
        name: 'CPU利用率',
        value: 0
      }, {
        name: '内存利用率',
        value: 1,
      }]
    }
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
    async init() {
      let res = null
      let xData = [];
      let XDataValue = [];
      if (this.showIndicatorItem === 0) {
        res = await wlanService.wlanApTopCpuUseRate();
      }
      if (this.showIndicatorItem === 1) {
        res = await wlanService.wlanApTopMemoryUseRate();
      }

      if (res.status == 200) {
        res.data.length > 0 && res.data.forEach(item => {
          xData.push(item.name);
          XDataValue.push(item.value);
        });
        if (!this.$refs.chart) {
          return
        }
        if (this.myChart == null || this.myChart.isDisposed()) {
          this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
        }
        this.options = {
          toolbox: {
            show: false
          },
          // legend: {
          //   type: 'scroll',
          //   show: this.settingData.graphProps.findIndex(p => p === 'showLegend') > -1,
          // },
          grid: {
            top: 60,
            left: 20,
            right: 20,
            bottom: 20,
          },
          tooltip: {
            className: 'port-detail-tooltip',
          },
          xAxis: {
            type: 'category',
            data: xData,
            axisLine: {
              "lineStyle": {
                "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              }
            },
            axisLabel: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
            }
          },
          yAxis: {
            type: 'value',
            minInterval: 1,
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
              formatter: function (value) {
                if (parseFloat(value).toString() === "NaN") {
                  return value
                }
                return Math.floor(100 * parseFloat(value)) / 100
              }
            }
          },
          series: [
            {
              data: XDataValue,
              type: 'bar',
              itemStyle: {
                color: '#2F8FFF'
              },
            }
          ]
        }
        setTimeout(() => {
          this.myChart.setOption(this.options, true)
        }, 100)
      }
    },
    refreshSize() {
      this.myChart && this.myChart.resize()
    },

    itemChange(value) {
      this.showIndicatorItem = value;
      this.init();
    }
  }
}
</script>

<style lang="scss" scoped>
</style>
