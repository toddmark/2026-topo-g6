<template>
  <div>
    <!-- -->
    <div class="widget-item">
      <div class="widget-item-header">
        <div class="title">流量趋势</div>
      </div>
      <div class="widget-item-body">
        <div class="barChart-container" v-loading="loading">
          <div class="item-selected">
            <span :class="{ 'show-me': !showTable, 'hide': showTable }" class="unit">Kbps</span>
            <div class="item-wrapper">
              <span :class="{ 'active': item.value == showIndicatorItem }" v-for="item in showItemsArray"
                @click="itemChange(item.value)">
                {{ item.name }}
              </span>
              <img v-if="showTable" src="static/images/widget/wd-performance-line.svg" alt="折线" @click="changeToChart">
              <img v-else src="static/images/widget/wd-performance-table.svg" alt="折线" @click="changeToChart">
            </div>
          </div>
          <div :class="{ 'show-me': !showTable, 'hide': showTable }" ref="chart" style="width: 100%; height: 240px;">
          </div>
          <div class="table-chart" :class="{ 'show-me': showTable, 'hide': !showTable }">
            <hite-static-table :value="page" :config="tableConfig">
            </hite-static-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import wlanService from '@/api/monitor/wlanService';
import utils from '@/utils/utils.js'

export default {
  name: 'liuliangTrend',
  mixins: [onThemeChanged],
  data() {
    return {
      loading: true,
      myChart: null,
      options: null,
      showIndicatorItem: 24,
      showItemsArray: [{
        name: '24h',
        value: 24
      }, {
        name: '3d',
        value: 3,
      }, {
        name: '7d',
        value: 7,
      }, {
        name: '30d',
        value: 30,
      }],
      form: {
        beginTime: new Date().getTime() - 86400000,
        endTime: new Date().getTime(),
      },
      showTable: false,
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "time", label: "时间", type: Date, width: 180, widthFixed: true },
          { name: "value", label: "值", width: 100 },
        ],
        tableHeight: 200,
      },
      page: [],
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
      // 每次初始化前清空page数组，避免内存溢出
      this.page = [];
      res = await wlanService.wlanAcIfstream({
        "beginTime": this.form.beginTime,
        "endTime": this.form.endTime
      });

      if (res.status == 200) {
        res.data.length > 0 && res.data[0]?.trends.forEach(item => {
          xData.push(item.time);
          XDataValue.push(item.value);
          this.page.push({time: item.time, value: item.value})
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
          dataZoom: [{
            type: 'slider',
            orient: 'horizontal',
            bottom: 15,
            height: 20,
            xAxisIndex: 0,
            labelFormatter: params => {
              let str = utils.timestampToString(xData[params], 'MM-dd HH:mm').replace(' ', '\n')
              return str
            },
            textStyle: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
            }
          }],
          grid: {
            top: 50,
            left: 40,
            right: 60,
            bottom: 40,
          },
          tooltip: {
            className: 'port-detail-tooltip',
            trigger: "axis",
            formatter: function (params) {
              return `${utils.timestampToString(params[0]?.name, 'MM-dd HH:mm')}:   ${Math.round(params[0]?.data)}`
            }
          },
          legend: {
            data: ['速率'],
            textStyle: {
              color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
            },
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
              formatter: function (value, index) {
                return utils.timestampToString(value, 'MM-dd HH:mm')
              }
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
              name: '速率',
              data: XDataValue,
              type: 'line',
              itemStyle: {
                color: '#2F8FFF'
              },
            }
          ]
        }
        setTimeout(() => {
          this.myChart.setOption(this.options, true)
          this.loading = false;
        }, 100)
      }
    },
    refreshSize() {
      this.myChart && this.myChart.resize()
    },

    itemChange(value) {
      this.loading = true;
      if (value === 24) {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000
        this.form.endTime = times.getTime()
      } else if (value === 3) {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000 * 3
        this.form.endTime = times.getTime()
      } else if (value === 7) {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000 * 7
        this.form.endTime = times.getTime()
      } else if (value === 30) {
        const times = new Date()
        this.form.beginTime = times.getTime() - 86400000 * 30
        this.form.endTime = times.getTime()
      }
      this.showIndicatorItem = value;
      this.init();
    },
    changeToChart() {
      this.showTable = !this.showTable;
    },
  }
}
</script>

<style lang="scss" scoped>
.barChart-container {
  position: relative;

  .item-wrapper {
    position: absolute;
    right: 0;
    top: -6px;
    width: 180px;
    z-index: 2;
  }

  .table-chart {
    position: absolute;
    left: 0;
    top: 40px;
    width: 100%;
    height: 100%;
    z-index: 1;
  }

  .show-me {
    opacity: 1;
    pointer-events: initial;
  }

  .hide {
    opacity: 0;
    pointer-events: none;
  }
}
</style>
