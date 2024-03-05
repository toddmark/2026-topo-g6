import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import * as echarts from "echarts";

export default {
  name: "industrialScreenAlarm7d",
  components: {IndustrialScreenBasePanel},
  props: {
    dataRefreshSeconds: {
      type: Number,
      default: 60
    },
    config: {
      type: Object,
      default: () => {
        return {
          title: "近7天告警趋势"
        }
      }
    }
  },
  data() {
    return {
      dataRefreshHandler: null,
      alarmData: [],
      chart: null,
      chartOption: {
        tooltip: {
          show: false
        },
        legend: {
          show: false
        },
        grid: {
          top: 25,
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
              fontWeight: 400,
              fontSize: 14,
              color: '#BCD2E7',
              lineHeight: 22,
              margin:20
            },
            data: []
          }
        ],
        series: [
          {
            name: 'alarm7d',
            type: 'line',
            symbol:'circle',
            symbolSize:32,
            showSymbol:true,
            showAllSymbol:true,
            itemStyle:{
              normal: {
                color: "rgba(0, 0, 0, 0)",
                borderColor: "#3CC4FF",
                borderWidth: 2,
                shadowColor: "rgba(0, 0, 0, .6)",
                shadowBlur: 0,
                shadowOffsetY: 2,
                shadowOffsetX: 2,
              },
            },
            label: {
              show: true,
              color: '#3CC4FF',
              fontWeight:400,
              fontSize: 12,
              lineHeight: 20,
              distance: 0,
              position: 'top'
            },
            lineStyle: {
              normal: {
                color: "#5E96BE",
                width: 1.5,
                shadowColor: "rgba(0,0,0,.3)",
                shadowBlur: 0,
                shadowOffsetY: 5,
                shadowOffsetX: 5,
              },
            },
            emphasis: {
              disabled: true
            },
            data: []
          },
          {
            type: "scatter",
            symbolSize: 5,
            itemStyle: {
              color: {
                type: "radial",
                r: 5,
                colorStops: [
                  {
                    offset: 0,
                    color: "#fff",
                  },
                  {
                    offset: 1,
                    color: "#fff",
                  },
                ],
                global: false,
              },
            },
            silent: true,
            z: 10,
            data: [],
          },
          {
            name: "bar",
            type: "bar",
            barWidth: 50,
            label: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            showBackground: true,
            backgroundStyle: {
              color: 'rgba(172,223,245,0.1)'
            },
            z: -12,
            data: [],
          }
        ]
      }
    }
  },
  mounted() {
    this.loadData();
    this.dataRefreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    loadData() {
      let now = new Date();
      now.setHours(0, 0, 0, 0);
      let beginTime = now.getTime() - 6 * 24 * 60 * 60 * 1000;
      let endTime = now.getTime() + 24 * 60 * 60 * 1000;
      return industrialScreenService.queryAlarmDayN({
        alarmLevel: '1,2,3,4,5',
        beginTime: beginTime,
        endTime: endTime,
      }).then(res => {
        if (res.status === 200) {
          let mergeData = [];
          for (let i = 1; i <= 5; i++) {
            let list = res.data[0]['' + i];
            if (i === 1) {
              mergeData = list;
            } else {
              mergeData.forEach((d, index) => d.value = d.value + list[index].value);
            }
          }
          this.alarmData = mergeData;
          this.updateChart();
        }
      });
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      this.chartOption.xAxis[0].data = [];
      this.chartOption.series[0].data = [];
      this.alarmData.forEach(p => {
        let date = new Date(p.date);
        this.chartOption.xAxis[0].data.push((date.getMonth() + 1) + "-" + date.getDate());
        this.chartOption.series[0].data.push(p.value);
        this.chartOption.series[1].data.push(p.value);
        this.chartOption.series[2].data.push(0);
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  destroyed() {
    if (this.dataRefreshHandler) {
      clearInterval(this.dataRefreshHandler);
    }
    if (this.chart) {
      this.chart.dispose();
    }
  },
}
