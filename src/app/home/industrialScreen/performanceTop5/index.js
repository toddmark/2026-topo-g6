import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import * as echarts from "echarts";
import '../mock.js';

export default {
  name: "industrialScreenPerformanceTop5",
  components: {IndustrialScreenBasePanel},
  props: {
    dataRefreshSeconds: {
      type: Number,
      default: 15
    },
    tabChangeSeconds: {
      type: Number,
      default: 15
    },
    config: {
      type: Object,
      default: () => {
        return {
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
      isLeft: true,
      leftData: [],
      rightData: [],
      chart: null,
      chartOption: {
        tooltip: {
          show: false
        },
        legend: {
          show: false
        },
        grid: {
          top:0,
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
              fontWeight:400,
              fontSize:14,
              color:'#BCD2E7',
              lineHeight:22
            },
            axisLine:{
              lineStyle:{
                opacity:0.2,
                type:'dashed'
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
              fontWeight:400,
              fontSize:14,
              color:'#BCD2E7',
              lineHeight:22
            },
            data: [] // ['192.168.200.100', '192.168.200.101', '192.168.200.102', '192.168.200.103', '192.168.200.104'] 从下向上
          }
        ],
        series: [
          {
            name: 'right',
            type: 'bar',
            stack: 'Total',
            barWidth: 8,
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
            data: [] // [25, 30, 34, 74, 39] 从下向上
          },
          {
            name: 'left',
            type: 'bar',
            stack: 'Total',
            barWidth: 8,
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
            data: [] // [-10, -25, -30, -70, -90] 从下向上
          }
        ]
      }
    }
  },
  mounted() {
    this.loadData();
    this.refreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    onTabChanged(name) {
      this.isLeft = name === this.config.leftIndicator.label;
      this.updateChart();
    },
    loadData() {
      let leftP = industrialScreenService.queryPerformanceTopN({
        resourceClass: this.config.resourceClass,
        orderByIndicator: this.config.leftIndicator,
        indicators: [this.config.leftIndicator, this.config.rightIndicator]
      }).then(res => {
        if (res.status === 200) {
          this.leftData = res.data;
        }
      });
      let rightP = industrialScreenService.queryPerformanceTopN({
        resourceClass: this.config.resourceClass,
        orderByIndicator: this.config.rightIndicator,
        indicators: [this.config.leftIndicator, this.config.rightIndicator]
      }).then(res => {
        if (res.status === 200) {
          this.rightData = res.data
        }
      });
      Promise.all([leftP, rightP]).then(() =>
        this.updateChart()
      )
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      let data = this.isLeft ? this.leftData : this.rightData;
      this.chartOption.yAxis[0].data = [];
      this.chartOption.series[0].data = []; //right
      this.chartOption.series[1].data = []; //left 需要取反
      data.forEach(p=>{  //反着放
        this.chartOption.yAxis[0].data.unshift(p.ip);
        let leftPoint = p.indicators.find(i=>i.name===this.config.leftIndicator.name && i.item===this.config.leftIndicator.item);
        let rightPoint = p.indicators.find(i=>i.name===this.config.rightIndicator.name && i.item===this.config.rightIndicator.item);
        this.chartOption.series[0].data.unshift(rightPoint?rightPoint.value:0);
        this.chartOption.series[1].data.unshift(leftPoint?-leftPoint.value:0);
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  destroyed() {
    if (this.refreshHandler) {
      clearInterval(this.refreshHandler);
    }
  },
}
