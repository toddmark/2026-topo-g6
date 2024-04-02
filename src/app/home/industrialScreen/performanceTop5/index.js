import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import * as echarts from "echarts";

export default {
  name: "industrialScreenPerformanceTop5",
  components: {IndustrialScreenBasePanel},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          tabChangeSeconds: 15,
          title: null,
          resourceClass: null,
          leftIndicator: {},
          rightIndicator: {}
        }
      }
    }
  },
  data() {
    return {
      currentIsLeft: true,
      nextIsLeft: null,
      leftData: [],
      rightData: [],
      chart: null,
      chartOption: {
        tooltip: {
          show: true,
          trigger: 'item',
          axisPointer: {
            type: 'none'
          },
          triggerOn: 'mousemove',
          className: 'echart-tooltip',
          appendToBody: false,
          position: function (point) {
            return [point[0] + 25, point[1] - 10];
          },
          formatter: function (params) {
            return Math.floor(params.value < 0 ? -params.value : params.value) + ' %'
          }
        },
        legend: {
          show: false
        },
        grid: {
          top: 0,
          left: 15,
          right: 15,
          bottom: 15,
          containLabel: true
        },
        xAxis: [
          {
            type: 'value',
            min: -100,
            max: 100,
            axisLabel: {
              formatter: function (value) {
                return value < 0 ? -value : value
              },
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
        yAxis: [
          {
            type: 'category',
            axisTick: {
              show: false
            },
            axisLabel: {
              fontWeight: 400,
              fontSize: 14,
              color: '#BCD2E7',
              lineHeight: 22
            },
            data: [] // ['192.168.200.100', '192.168.200.101', '192.168.200.102', '192.168.200.103', '192.168.200.104'] 从下向上
          }
        ],
        series: [
          {
            name: 'right',
            type: 'bar',
            cursor: 'default',
            stack: 'Total',
            barWidth: 10,
            label: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(
                1, 0, 0, 0,
                [
                  {offset: 1, color: 'rgba(76,255,201,0)'},
                  {offset: 0, color: '#4CFFB4'}
                ]
              )
            },
            showBackground: true,
            backgroundStyle: {
              color: 'rgba(172,223,245,0.1)'
            },
            data: [] // [25, 30, 34, 74, 39] 从下向上
          },
          {
            name: 'left',
            type: 'bar',
            cursor: 'default',
            stack: 'Total',
            barWidth: 10,
            label: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(
                0, 0, 1, 0,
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
            data: [] // [-10, -25, -30, -70, -90] 从下向上
          },
          {
            name: 'lines-right',
            type: 'lines',
            silent: true,
            coordinateSystem: 'cartesian2d',
            effect: {
              show: true,
              period: 2.5,
              trailLength: 0.5, //控制拖尾长度
              symbolSize: 10,
              symbol: 'rect',
              loop: true,
              color: 'rgba(255,255,255,1)' //流光颜色
            },
            lineStyle: {
              width: 0,
              opacity: 0.6,
              curveness: 0
            },
            z: 99,
            data: [],
          },
          {
            name: 'lines-left',
            type: 'lines',
            silent: true,
            coordinateSystem: 'cartesian2d',
            effect: {
              show: true,
              period: 2.5,
              trailLength: 0.5, //控制拖尾长度
              symbolSize: 10,
              symbol: 'rect',
              loop: true,
              color: '#fff' //流光颜色
            },
            lineStyle: {
              width: 0,
              opacity: 0.6,
              curveness: 0
            },
            z: 99,
            data: [],
          },
        ]
      }
    }
  },
  mounted() {

  },
  methods: {
    onApplyTabChange(nextTabIndex) {
      this.nextIsLeft = nextTabIndex === 0;
      this.loadData().then(() => {
        this.$refs.basePanel.changeTab();
        this.currentIsLeft = this.nextIsLeft;
        this.updateChart();
      }).catch(() =>
        this.$refs.basePanel && this.$refs.basePanel.changeTabFailed()
      );
    },
    loadData() {
      return industrialScreenService.queryPerformanceTopN({
        resourceClass: this.config.resourceClass,
        indicator: this.indicatorsName([this.config.leftIndicator, this.config.rightIndicator]),
        indicatorItem: this.indicatorsFullName([this.config.leftIndicator, this.config.rightIndicator]),
        topN: 5,
        orderItem: this.nextIsLeft ? this.indicatorFullName(this.config.leftIndicator) : this.indicatorFullName(this.config.rightIndicator),
        orderType: 'desc'
      }).then(res => {
        if (res.status === 200) {
          if (this.nextIsLeft) {
            this.leftData = res.data[0];
          } else {
            this.rightData = res.data[0];
          }
        } else {
          return Promise.reject(res.message);
        }
      });
    },
    indicatorFullName(indicator) {
      return indicator.name + "." + indicator.item;
    },
    indicatorsName(indicators) {
      return indicators.map(item => item.name).join(",");
    },
    indicatorsFullName(indicators) {
      return indicators.map(item => this.indicatorFullName(item)).join(",");
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      let data = this.currentIsLeft ? this.leftData : this.rightData;
      this.chartOption.yAxis[0].data = [];
      this.chartOption.series[0].data = []; //right
      this.chartOption.series[1].data = []; //left 需要取反
      this.chartOption.series[2].data = []; //right特效
      this.chartOption.series[3].data = []; //left特效 需要取反
      data.list.forEach((p, index) => {  //反着放
        this.chartOption.yAxis[0].data.unshift(p.ip);
        this.chartOption.series[0].data.unshift(p[this.indicatorFullName(this.config.rightIndicator)]);
        this.chartOption.series[1].data.unshift(-p[this.indicatorFullName(this.config.leftIndicator)]);
        this.chartOption.series[2].data.unshift({
          coords: [
            [0, data.list.length - index - 1],
            [p[this.indicatorFullName(this.config.rightIndicator)], data.list.length - index - 1]
          ]
        });
        this.chartOption.series[3].data.unshift({
          coords: [
            [0, data.list.length - index - 1],
            [-p[this.indicatorFullName(this.config.leftIndicator)], data.list.length - index - 1]
          ]
        });
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
    }
  },
}
