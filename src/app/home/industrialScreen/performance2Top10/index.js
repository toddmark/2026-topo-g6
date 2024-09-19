import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import * as echarts from "echarts";
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js"
// import '../mock.js';

export default {
  name: "industrialScreenPerformance2Top10",
  mixins: [formatTargetUnit],
  components: {IndustrialScreenBasePanel},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          dataChangeSeconds: 5,
          title: null,
          resourceClass: null,
          indicators: []
        }
      }
    }
  },
  data() {
    return {
      lock: false,
      manualHover: false,
      tabs: this.config.indicators.map(i => i.label),
      currentTabIndex: null,
      nextTabIndex: 0,
      currentDataIndex: null,
      nextDataIndex: 0,
      dataList: [],
      chart: null,
      currUnit: '',
      targetUnit: '',
      chartOption: {
        tooltip: {
          show: true,
          trigger: 'axis',
          axisPointer: {
            type: 'line',
            lineStyle: {
              color: 'rgba(172,223,245,0.1)',
              type: "solid",
              width: 52,
            }
          },
          triggerOn: 'mousemove',
          className: 'echart-tooltip',
          appendToBody: false,
          position: function (point, params, dom, rect, size) {
            let obj = {top: 26};
            if (point[0] < size.viewSize[0] * 0.7) { //在左侧
              obj.left = point[0] + 26;
            } else {
              obj.right = size.viewSize[0] - point[0] + 26;
            }
            return obj;
          },
          formatter: (params) => {
            if(this.targetUnit) {
              return "链路名称：" + params[0].name + "<br />当前值&emsp;：" + this.__tFormatTargetUnit({value: params[0].value, unit: this.currUnit, targetUnit: this.targetUnit, indicatorName: this.config.indicators[this.nextTabIndex].name, itemName: this.config.indicators[this.nextTabIndex].item});
            } else {
              return "链路名称：" + params[0].name + "<br />当前值&emsp;：" + this.__indicatoItemFormatUnit({value: params[0].value, unit: this.currUnit, indicatorName: this.config.indicators[this.nextTabIndex].name, itemName: this.config.indicators[this.nextTabIndex].item})
            }
          }
        },
        legend: {
          show: false
        },
        grid: {
          top: 15,
          left: 15,
          right: 15,
          bottom: 15,
          containLabel: true
        },
        yAxis: [
          {
            type: 'value',
            min: 0,
            axisLabel: {
              fontWeight: 400,
              fontSize: 14,
              color: '#BCD2E7',
              lineHeight: 22,
              formatter: value => {
                if (parseFloat(value).toString() === "NaN") {
                  return value
                }
                if(this.targetUnit) {
                  return this.__tFormatTargetUnit({value, unit: this.currUnit, targetUnit: this.targetUnit, indicatorName: this.config.indicators[this.nextTabIndex].name, itemName: this.config.indicators[this.nextTabIndex].item, showUnit: false})
                } else {
                  return this.__indicatoItemFormatUnit({value: value, unit: this.currUnit, indicatorName: this.config.indicators[this.nextTabIndex].name, itemName: this.config.indicators[this.nextTabIndex].item})
                }
              }
            },
            splitLine: {
              lineStyle: {
                opacity: 0.2,
                type: 'dotted'
              }
            }
          }
        ],
        xAxis: [
          {
            type: 'category',
            axisTick: {
              show: false
            },
            axisLabel: {
              formatter: function (value) {
                //截短加...
                if (value.length > 8) {
                  return value.substring(0, 5) + "...";
                } else {
                  return value;
                }
              },
              fontWeight: 400,
              fontSize: 14,
              color: '#BCD2E7',
              lineHeight: 22
            },
            data: [] // ['192.168.200.100', '192.168.200.101', '192.168.200.102', '192.168.200.103', '192.168.200.104'] 从左到右
          }
        ],
        series: [
          {
            name: 'link',
            type: 'bar',
            cursor: 'default',
            barWidth: 30,
            label: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(
                0, 0, 0, 1,
                [
                  {offset: 0, color: '#4CFFFF'},
                  {offset: 0.08, color: 'rgba(17,204,215,0.96)'},
                  {offset: 0.59, color: 'rgba(9,119,199,0.69)'},
                  {offset: 1, color: 'rgba(9,119,199,0)'}
                ]
              )
            },
            showBackground: false,
            data: [] // [25, 30, 34, 74, 39] 从左到右
          }
        ]
      }
    }
  },
  mounted() {
    this.changeData()
  },
  methods: {
    onApplyTabChange(nextTabIndex) {
      this.nextDataIndex = 0;
      this.nextTabIndex = nextTabIndex;
      this.changeData();
    },
    changeData() {
      if (this.lock) {
        if (this.nextDataIndex === 0) { //需要加载数据
          this.$refs.basePanel && this.$refs.basePanel.changeTabFailed();
        }
        return;
      }
      if (this.nextDataIndex === 0) { //需要加载数据
        this.lock = true;
        this.loadData().then(() => {
          this.currentTabIndex = this.nextTabIndex;
          this.nextTabIndex = this.nextTabIndex + 1;
          if (this.nextTabIndex >= this.config.indicators.length) {
            this.nextTabIndex = 0;
          }
          let lastDataIndex = this.currentDataIndex;
          this.currentDataIndex = this.nextDataIndex;
          this.nextDataIndex = this.nextDataIndex + 1;
          if (this.nextDataIndex >= this.dataList[this.currentTabIndex].linkData.length) {
            this.nextDataIndex = 0;
          }
          this.updateChart();
          this.$nextTick(() => {
            this.$refs.basePanel.changeTab();
            this.chartHighlightNext(lastDataIndex, this.currentDataIndex);
          })
          this.lock = false;
        }).catch(() => {
          //数据加载失败，则跳过这个失败的tab加载下一个tab
          this.nextTabIndex = this.nextTabIndex + 1;
          if (this.nextTabIndex >= this.config.indicators.length) {
            this.nextTabIndex = 0;
          }
          this.$refs.basePanel && this.$refs.basePanel.changeTabFailed();
          this.lock = false;
        });
      } else { //不加载数据，轮播下个数据
        let lastDataIndex = this.currentDataIndex;
        this.currentDataIndex = this.nextDataIndex;
        this.nextDataIndex = this.nextDataIndex + 1;
        if (this.nextDataIndex >= this.dataList[this.currentTabIndex].linkData.length) {
          this.nextDataIndex = 0;
        }
        this.chartHighlightNext(lastDataIndex, this.currentDataIndex);
      }
    },
    chartHighlightNext(lastIndex, nextIndex) {
      if (this.manualHover) {
        return;
      }
      this.chart.dispatchAction({
        type: 'hideTip'
      });
      this.chart.dispatchAction({
        type: 'showTip',
        seriesIndex: 0,
        dataIndex: nextIndex
      });
    },
    loadData() {
      let indicator = this.config.indicators[this.nextTabIndex];
      let showItems = {};
      showItems[indicator.name] = indicator.item;
      return industrialScreenService.queryLinkPerformanceTopN({
        resourceClass: this.config.resourceClass,
        indicator: indicator.name,
        indicatorItem: this.indicatorFullName(indicator),
        topN: 10,
        orderItem: this.indicatorFullName(indicator),
        orderType: 'desc',
        showItems: showItems
      }).then(res => {
        if (res.status === 200) {
          this.dataList[this.nextTabIndex] = res.data[0];
        } else {
          return Promise.reject(res.message);
        }
      });
    },
    indicatorFullName(indicator) {
      return indicator.name + "#" + indicator.item;
    },
    onMouseover() {
      this.manualHover = true;
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
        this.$refs.dataChart.addEventListener("mousemove",this.onMouseover);
        let _this = this;
        this.chart.on('globalout', () => {
          _this.manualHover = false;
        });
      }
      let data = this.dataList[this.currentTabIndex];
      let minNonZero = 0
      for(let i = data.linkData.length -1; i >= 0; i--) {
        if(data.linkData[i] && data.linkData[i].extraValue && Number(data.linkData[i].extraValue) > 0) {
          minNonZero = Number(data.linkData[i].extraValue)
          break
        }
      }
      this.currUnit = this.dataList[this.currentTabIndex].extraColumn.find(c=>c.name===this.config.indicators[this.currentTabIndex].item).unit
      if(minNonZero > 0) {
        this.targetUnit = this.__getTargetUnit(minNonZero, this.currUnit, this.config.indicators[this.currentTabIndex].name, this.config.indicators[this.currentTabIndex].item)
      } else {
        this.targetUnit = this.currUnit
      }
      this.chartOption.xAxis[0].data = [];
      this.chartOption.series[0].data = [];
      data.linkData.forEach(p => {
        this.chartOption.xAxis[0].data.push(p.linkLabel);
        this.chartOption.series[0].data.push(p.extraValue);
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
    }
    if(this.$refs.dataChart){
      this.$refs.dataChart.removeEventListener("mousemove",this.onMouseover);
    }
  },
}
