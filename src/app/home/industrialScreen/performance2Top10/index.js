import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import * as echarts from "echarts";
// import '../mock.js';

export default {
  name: "industrialScreenPerformance2Top10",
  components: {IndustrialScreenBasePanel},
  props: {
    dataChangeSeconds: {
      type: Number,
      default: 5
    },
    config: {
      type: Object,
      default: () => {
        return {
          title: null,
          resourceClass: null,
          indicators: []
        }
      }
    }
  },
  data() {
    return {
      dataChangeHandler: null,
      tabs: this.config.indicators.map(i => i.label),
      currentTabIndex: null,
      nextTabIndex: 0,
      currentDataIndex: null,
      nextDataIndex: 0,
      dataList: [],
      chart: null,
      chartOption: {
        tooltip: {
          show: true,
          trigger: 'axis',
          axisPointer: {
            type: 'none'
          },
          triggerOn: 'none',
          className: 'echart-tooltip',
          appendToBody:false,
          position: function (point, params, dom, rect, size) {
            let obj = {top: 26};
            if (point[0] < size.viewSize[0] * 0.7) { //在左侧
              obj.left = point[0] + 10;
            } else {
              obj.right = size.viewSize[0] - point[0] + 10;
            }
            return obj;
          },
          formatter: () => {
            let data = this.dataList[this.currentTabIndex];
            let point = data.list[this.currentDataIndex];
            return "链路名称：" + point.resourceLabel + "<br />当前值&emsp;：" + point[this.indicatorFullName(this.config.indicators[this.currentTabIndex])] + data.columns[0].unit;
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
              lineHeight: 22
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
            barWidth: 20,
            label: {
              show: false
            },
            emphasis: {
              disabled: true,
              label: {
                show: true,
                formatter: function (params) {
                  return params.value + " 哈哈哈";
                },
                backgroundColor: 'rgba(7,11,19,0.8)',
                width: 256,
                height: 72,
                borderRadius: 8,
                overflow: 'break',
                position: [-120, 10],
                color: '#FFFFFF',
                align: 'left',
                verticalAlign: 'middle',
                padding: 8
              }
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
            showBackground: true,
            backgroundStyle: {
              color: 'rgba(172,223,245,0.1)'
            },
            data: [] // [25, 30, 34, 74, 39] 从左到右
          }
        ]
      }
    }
  },
  mounted() {
    this.changeData()
    this.dataChangeHandler = setInterval(() => this.changeData(), this.dataChangeSeconds * 1000);
  },
  methods: {
    changeData() {
      if (this.nextDataIndex === 0) { //需要加载数据
        this.loadData().then(() => {
          this.currentTabIndex = this.nextTabIndex;
          this.nextTabIndex = this.nextTabIndex + 1;
          if (this.nextTabIndex >= this.config.indicators.length) {
            this.nextTabIndex = 0;
          }
          let lastDataIndex = this.currentDataIndex;
          this.currentDataIndex = this.nextDataIndex;
          this.nextDataIndex = this.nextDataIndex + 1;
          if (this.nextDataIndex >= this.dataList[this.currentTabIndex].list.length) {
            this.nextDataIndex = 0;
          }
          this.updateChart();
          this.$nextTick(() => {
            this.$refs.basePanel.changeTab();
            this.chartHighlightNext(lastDataIndex, this.currentDataIndex);
          })
        });
      } else { //不加载数据，轮播下个数据
        let lastDataIndex = this.currentDataIndex;
        this.currentDataIndex = this.nextDataIndex;
        this.nextDataIndex = this.nextDataIndex + 1;
        if (this.nextDataIndex >= this.dataList[this.currentTabIndex].list.length) {
          this.nextDataIndex = 0;
        }
        this.chartHighlightNext(lastDataIndex, this.currentDataIndex);
      }
    },
    chartHighlightNext(lastIndex, nextIndex) {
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
      return industrialScreenService.queryPerformanceTopN({
        resourceClass: this.config.resourceClass,
        indicator: this.config.indicators[this.nextTabIndex].name,
        indicatorItem: this.indicatorFullName(this.config.indicators[this.nextTabIndex]),
        topN: 10,
        orderItem: this.indicatorFullName(this.config.indicators[this.nextTabIndex]),
        orderType: 'desc'
      }).then(res => {
        if (res.status === 200) {
          this.dataList[this.nextTabIndex] = res.data[0];
        }
      });
    },
    indicatorFullName(indicator) {
      return indicator.name + "." + indicator.item;
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      let data = this.dataList[this.currentTabIndex];
      this.chartOption.xAxis[0].data = [];
      this.chartOption.series[0].data = [];
      data.list.forEach(p => {
        this.chartOption.xAxis[0].data.push(p.resourceLabel);
        this.chartOption.series[0].data.push(p[this.indicatorFullName(this.config.indicators[this.currentTabIndex])]);
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  destroyed() {
    if (this.dataChangeHandler) {
      clearInterval(this.dataChangeHandler);
    }
    if(this.chart){
      this.chart.dispose();
    }
  },
}
