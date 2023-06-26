<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%"></div>
  </div>
</template>
<script>
import * as echarts from "echarts";
export default {
  name: "pieChart",
  props: {
    settingData: {
      type: Object,
    },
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
              name: "Router",
            },
            {
              children: [],
              count: 3,
              label: "三层交换机",
              name: "Switch3",
            },
            {
              children: [],
              count: 2,
              label: "二层交换机",
              name: "Switch2",
            },
          ],
          count: 5,
          label: "网络设备",
          name: "Network",
        },
        {
          children: [],
          count: 0,
          label: "路由器",
          name: "Router",
        },
        {
          children: [],
          count: 3,
          label: "三层交换机",
          name: "Switch3",
        },
        {
          children: [],
          count: 2,
          label: "二层交换机",
          name: "Switch2",
        },
      ],
      options: null,
    };
  },
  mounted() {
    this.init();
    window.addEventListener("resize", this.resize);
  },
  methods: {
    init() {
      let sum = 0;
      this.form.forEach((item) => (sum += item.count));
      this.myChart = echarts.init(this.$refs.chart);
      this.options = {
        toolbox: {
          show: false,
        },
        legend: {
          show: false,
        },
        series: [
          {
            type: "pie",
            radius: "50%",
            data: this.form.map((item) => ({
              value: item.count,
              name:
                item.label +
                "：" +
                item.count +
                "(" +
                ((100 * item.count) / sum).toFixed(2) +
                "%)",
            })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)",
              },
            },
          },
        ],
      };
      this.myChart.setOption(this.options, true);
    },
    resize() {
      this.$nextTick(() => {
        this.myChart && this.myChart.resize();
      });
    },
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resize);
  },
};
</script>

<style lang="scss" scoped>
.pieChart-container {
  width: 900px;
  height: 356px;
  margin: 0 auto;
  background: #2C303B;
}
</style>
