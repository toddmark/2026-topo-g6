<template>
  <div class="barChart-container">
    <div ref="chart" style="width: 100%; height: 100%"></div>
  </div>
</template>
<script>
import * as echarts from "echarts";
import colorboard from "@/utils/colorboard.js"

export default {
  name: "barChart",
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      myChart: null,
      form: [
        {
          children: [
            {
              children: [],
              count: 0,
              label: "路由器",
              name: "router",
            },
            {
              children: [],
              count: 3,
              label: "三层交换机",
              name: "switch3",
            },
            {
              children: [],
              count: 2,
              label: "二层交换机",
              name: "switch2",
            },
          ],
          count: 5,
          label: "网络设备",
          name: "network",
        },
        {
          children: [
            {
              children: [],
              count: 3,
              label: "Linux",
              name: "linux",
            },
            {
              children: [],
              count: 0,
              label: "Windows",
              name: "windows",
            },
          ],
          count: 3,
          label: "服务器",
          name: "host",
        },
        {
          children: [
            {
              children: [],
              count: 0,
              label: "物理链路",
              name: "physicallink",
            },
          ],
          count: 0,
          label: "链路",
          name: "link",
        },
        {
          children: [],
          count: 0,
          label: "物理链路",
          name: "physicallink",
        },
      ],
      options: null,
    }
  },
  mounted() {
    this.init()
    window.addEventListener("resize", this.resize)
  },
  methods: {
    init() {
      this.myChart = echarts.init(this.$refs.chart, 'hiteTheme')
      const series = [{
        type: 'bar',
        data: this.form.map((item, index) => ({
          name: item.label,
          value: [item.label, item.count],
          itemStyle: {
            color: colorboard[index]
          }
        })),
        label: {
          show: this.settingData.graphProps.findIndex(p => p === 'showTag') > -1,
        }
      }]
      this.options = {
        title: {
          show: this.settingData.graphProps.findIndex(p => p === 'showUnit') > -1,
          subtext: '个',
          subtextStyle: {
          },
        },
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
        tooltip: {},
        xAxis: {
          type: 'category',
          data: this.form.map(item => item.label),
          axisLine: {
            show: false
          }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          axisLabel: {
            formatter: function (value) {
              if(parseFloat(value).toString() === "NaN") {
                return value
              }
              return Math.floor(100 * parseFloat(value)) / 100
            }
          }
        },
        series: series
      }
      this.myChart.setOption(this.options, true)
    },
    resize() {
      this.$nextTick(() => {
        this.myChart && this.myChart.resize()
      })
    },
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resize)
  },
};
</script>

<style lang="scss" scoped>
.barChart-container {
  width: 900px;
  height: 356px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
}
</style>
