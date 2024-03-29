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
      resizeHandler: () => {
        this.$nextTick(() => {
          this.myChart.resize()
        })
      },
      setItemEventHandler: () => {
        this.$nextTick(() => {
          this.init()
        })
      }
    };
  },
  mounted() {
    this.init();
    window.addEventListener('resize', this.resizeHandler)
    window.addEventListener("themeChange", this.setItemEventHandler)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    window.removeEventListener("themeChange", this.setItemEventHandler)
    if (this.myChart) {
      this.myChart.dispose()
      this.myChart = null
    }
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

      let gridTop = 15
      let gridBottom = 10
      if(this.data.chartLegend) { //显示图例
        if(this.data.chartLegendPosition == "Top") {
          if(this.data.dataSource.title.show) { // 显示标题
            gridTop = 60
            gridBottom = 10
          } else { //不显示标题
            gridTop = 30
            gridBottom = 10
          }
        } else if(this.data.chartLegendPosition == "Bottom") {
          if(this.data.dataSource.title.show) { // 显示标题
            gridTop = 30
            gridBottom = 30
          } else { //不显示标题
            gridTop = 15
            gridBottom = 30
          }
        }
      } else { //不显示图例
        if(this.data.dataSource.title.show) { // 显示标题
          gridTop = 30
          gridBottom = 10
        } else { //不显示标题
          gridTop = 15
          gridBottom = 10
        }
      }

      this.myChart.setOption({
        title: this.data.dataSource.title,
        toolbox: {
          show: false,
        },
        legend: {
          show: this.data.chartLegend,
          top: this.data.chartLegendPosition == "Top"? (this.data.dataSource.title.show? 30: 0) : "auto",
          bottom: this.data.chartLegendPosition == "Bottom" ? 5 : "auto",
          left:
            this.data.chartLegendPosition == "Left" ||
            this.data.chartLegendPosition == "Right"
              ? this.data.chartLegendPosition.toLowerCase()
              : "center",
          type: "scroll",
          data: legendData,
          pageTextStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          textStyle: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
          },
        },
        grid: {
          top: gridTop,
          left: 50,
          right: 60,
          bottom: gridBottom,
          containLabel: true
        },
        tooltip: {
          show: true,
          trigger: 'axis',
          formatter: function(params) {
            if(params == null || params.length == 0) {
              return ''
            }
            let str = !params[0].seriesName && params[0].seriesName != 'undefined'?  (params[0].seriesName+ '<br />'): ''
            params.forEach(param => {
              if(param.value[1] != null && param.value[1] !== '' && param.value[1] != 'undefined') {
                str += param.marker + param.value[0] + '&nbsp;&nbsp;' + param.value[1] + "<br />";
              }
            })
            return str;
          }
        },
        xAxis: {
          type: this.data.dataSource.xAxis.type,
          boundaryGap: false,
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
            // formatter: function (value) {
            //   return utils.timestampToString(value, "YYYY-MM-dd HH:mm:ss");
            // },
          },
        },
        yAxis: {
          type: "value",
          axisLine: {
            show: true,
            "lineStyle": {
              "color": this.$$theme == 'dark'? "#555B67": "#DEDEDE"
            }
          },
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
