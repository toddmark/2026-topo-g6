<template>
  <div class="lineChart-container">
    <div
      ref="chart"
      :style="'height:' + chartHeight + 'px; width:' + chartWidth + 'px'"
    ></div>
  </div>
</template>
<script>
import * as echarts from "echarts";
import utils from "@/utils/utils.js";

export default {
  name: "lineChart",
  props: ["data", "chartHeight", "chartWidth"],
  data() {
    return {
      myChart: null,
    };
  },
  mounted() {
    this.init();
    window.addEventListener("resize", () => {
      this.$nextTick(() => {
        this.myChart.resize();
      });
    });
    const _this = this;
    window.addEventListener("setItemEvent", function (e) {
      if (e.key === "theme") {
        _this.$nextTick(() => {
          _this.init();
        });
      }
    });
  },
  methods: {
    init() {
      this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
      if(!this.data.dataSource) {
        return
      }
      const legendData = [];
      this.data.dataSource.series &&
        this.data.dataSource.series.forEach((item) => {
          legendData.push({
            name: item.name,
            // 强制设置图形为圆。
            icon: "circle",
          });
        });
      this.myChart.setOption({
        title: this.data.dataSource.title,
        toolbox: {
          show: false,
        },
        legend: {
          show: this.data.chartLegend,
          top:
            this.data.chartLegendPosition == "Top"
              ? this.data.dataSource.title.show
                ? 30
                : 0
              : "middle",
          bottom: this.data.chartLegendPosition == "Bottom" ? 10 : "middle",
          left:
            this.data.chartLegendPosition == "Left" ||
            this.data.chartLegendPosition == "Right"
              ? this.data.chartLegendPosition.toLowerCase()
              : "center",
          type: "scroll",
          data: legendData,
          textStyle: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
          },
        },
        grid: {
          top: this.data.dataSource.title.show ? 70 : 40,
          left: 50,
          right: 60,
          bottom: 20,
        },
        tooltip: {},
        xAxis: {
          type: this.data.dataSource.xAxis.type,
          data: this.data.dataSource.xAxis.data,
          min: this.data.dataSource.xAxis.data[0],
          max: this.data.dataSource.xAxis.data[
            this.data.dataSource.xAxis.data.length - 1
          ],
          axisLine: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
            },
          },
          axisLabel: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            showMaxLabel: true,
            hideOverlap: false,
            formatter: function (value) {
              return utils.timestampToString(value, "YYYY-MM-dd HH:mm:ss");
            },
          },
          axisTick: {
            // interval: 0
          },
        },
        yAxis: {
          type: "value",
          splitLine: {
            lineStyle: {
              color: [this.$$theme == "dark" ? "#555B67" : "#DEDEDE"],
            },
          },
          axisTick: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
            },
          },
          axisLabel: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            formatter: function (value) {
              if (parseFloat(value).toString() === "NaN") {
                return value;
              }
              return Math.floor(100 * parseFloat(value)) / 100;
            },
          },
        },
        series: this.data.dataSource.series,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.lineChart-container {
  width: 100%;
  height: 100%;
}
</style>
