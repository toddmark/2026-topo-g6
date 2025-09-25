import * as echarts from "echarts";
import widgetService from "@/api/home/widget/widgetService.js";
import utils from "@/utils/utils.js";
import formatTargetUnit from "@/app/home/mixins/formatTargetUnit.js";

export default {
  name: "HistoryChart",
  mixins: [formatTargetUnit],
  props: {
    data: {
      type: Object,
    },
    timeRangeForm: {
      type: Object,
      default: () => ({ dateTimeRange: null }),
    },
    form: {
      type: Object,
      default: () => ({
        timeRange: "1",
        beginTime: null,
        endTime: null,
      }),
    },
  },
  data() {
    return {
      myChart: null,
      chartData: [],
      options: null,
    };
  },
  watch: {
    "form.timeRange": {
      handler(val) {
        if (val != "custom") {
          this.repaintChart();
        }
      },
    },
    "timeRangeForm.dateTimeRange": {
      handler(val) {
        if (this.form.timeRange === "custom") {
          this.datePickerChange(val);
        }
      },
    },
  },
  created() {},
  mounted() {
    const { beginTime, endTime } = this.form;
    // 时间不为空
    if (
      [beginTime, endTime].every((item) => this.__isNotEmpty(item))
    ) {
      this.init();
    }
    window.addEventListener("resize", this.resize);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resize);
  },
  methods: {
    init() {
      widgetService
        .queryWidgetByName("performance", {
          beginTime: this.form.beginTime,
          endTime: this.form.endTime,
          indicatorParams: [
            {
              resourceClass: this.data.resourceClass,
              resourceId: this.data.resourceId,
              name: this.data.indicatorName,
              itemName: this.data.itemName,
              alias: this.data.alias,
              unit: this.data.unit,
              key: this.data.keyValue,
            },
          ],
        })
        .then((res) => {
          if (res.status == 200) {
            if (!res.data[0].list || res.data[0].list.length === 0) {
              return;
            }
            this.chartData = res.data[0].list[0];
            this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
            let xAxisArr = [];
            const yAxisOptions = [];
            const legendData = [];
            const seriesData = [];

            legendData.push({
              name: JSON.parse(this.chartData.config).alias,
              // 强制设置图形为圆。
              icon: "circle",
            });
            this.chartData.data &&
              this.chartData.data.length > 0 &&
              this.chartData.data.forEach((im) => {
                xAxisArr.push(im.time);
              });
            xAxisArr = Array.from(new Set(xAxisArr));
            xAxisArr.sort();
            let max = 0;
            let min = 0;
            this.chartData.data.forEach((d) => {
              if (max < d.value) {
                max = d.value;
              }
              if (min > d.value) {
                min = d.value;
              }
            });
            if (min == 0 && max == 0) {
              max = 1;
            }
            const targetUnit = this.__getTargetUnit(
              Math.max(Math.abs(max), Math.abs(min)),
              this.chartData.unit,
              this.chartData.indicatorName,
              this.chartData.indicatorItemName
            );
            yAxisOptions.push({
              type: "value",
              interval: (max - min) / 5,
              splitNumber: 5,
              min: min,
              max: max,
              position: "left",
              axisLine: {
                show: true,
                lineStyle: {
                  color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
                },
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
                formatter: (value) => {
                  if (parseFloat(value).toString() === "NaN") {
                    return value;
                  }
                  if (targetUnit) {
                    return this.__tFormatTargetUnit({
                      value,
                      unit: this.chartData.unit,
                      targetUnit,
                      indicatorName: this.chartData.indicatorName,
                      itemName: this.chartData.indicatorItemName,
                    });
                  } else {
                    return this.__indicatoItemFormatUnit({
                      value: value,
                      unit: this.chartData.unit,
                      indicatorName: this.chartData.indicatorName,
                      itemName: this.chartData.indicatorItemName,
                    });
                  }
                },
              },
            });

            const lineData = this.chartData.data.map((item) => ({
              value: [item.time, item.value, this.chartData.unit],
              label: {
                show: false,
              },
            }));
            let linearY = -1;
            if (lineData.find((ld) => ld.value[1] > 0)) {
              linearY = 1;
            }
            seriesData.push({
              type: "line",
              name: JSON.parse(this.chartData.config).alias,
              symbolSize: (params, data) => {
                if (params[1] != null && params[1] !== "") {
                  const dataIndex = data.dataIndex;
                  if (dataIndex == 0) {
                    //第一个点
                    if (dataIndex + 1 < lineData.length) {
                      if (
                        lineData[dataIndex + 1].value[1] == null ||
                        lineData[dataIndex + 1].value[1] === ""
                      ) {
                        return 5;
                      }
                      return 0;
                    } else {
                      // 只有一个点
                      return 5;
                    }
                  } else if (dataIndex == lineData.length - 1) {
                    // 最后一个点
                    if (dataIndex - 1 >= 0) {
                      if (
                        lineData[dataIndex - 1].value[1] == null ||
                        lineData[dataIndex - 1].value[1] === ""
                      ) {
                        return 5;
                      }
                      return 0;
                    } else {
                      // 只有一个点
                      return 0;
                    }
                  } else {
                    if (
                      (lineData[dataIndex - 1].value[1] != null &&
                        lineData[dataIndex - 1].value[1] !== "") ||
                      (lineData[dataIndex + 1].value[1] != null &&
                        lineData[dataIndex + 1].value[1] !== "")
                    ) {
                      return 0;
                    } else {
                      return 5;
                    }
                  }
                }
                return 0;
              },
              smooth: true,
              yAxisIndex: 0,
              itemStyle: {
                color: this.$$colors[0],
              },
              connectNulls: false,
              areaStyle: {
                color: {
                  type: "linear",
                  x: 0,
                  y: linearY < 0 ? 1 : 0,
                  x2: 0,
                  y2: linearY > 0 ? 1 : 0,
                  colorStops: [
                    {
                      offset: 0,
                      color: this.toColorRgba(this.$$colors[0], 0.3), // 0% 处的颜色
                    },
                    {
                      offset: 1,
                      color: this.toColorRgba(this.$$colors[0], 0), // 100% 处的颜色
                    },
                  ],
                  global: false, // 缺省为 false
                },
              },
              data: lineData,
            });
            this.options = {
              tooltip: {
                show: true,
                trigger: "axis",
                formatter: (params) => {
                  if (params == null || params.length == 0) {
                    return "";
                  }
                  let str = "";
                  params.forEach((param) => {
                    if (param.value[1] != null) {
                      str +=
                        param.marker +
                        this.__indicatoItemFormatUnit({
                          value: param.value[1],
                          unit: param.value[2],
                          indicatorName: this.chartData.indicatorName,
                          itemName: this.chartData.indicatorItemName,
                        }) +
                        "<br />";
                    }
                  });
                  if (str) {
                    str =
                      utils.timestampToString(
                        params[0].value[0],
                        "MM-dd HH:mm"
                      ) +
                      "<br />" +
                      str;
                  }
                  return str;
                },
              },
              legend: {
                type: "scroll",
                // padding: [2, 50],
                show: true,
                data: legendData,
                pageTextStyle: {
                  color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
                },
                textStyle: {
                  color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
                },
              },
              dataZoom: [
                {
                  type: "slider",
                  orient: "horizontal",
                  bottom: 15,
                  height: 20,
                  xAxisIndex: 0,
                  labelFormatter: (params) => {
                    let str = utils
                      .timestampToString(params, "MM-dd HH:mm")
                      .replace(" ", "\n");
                    return str;
                  },
                  textStyle: {
                    color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
                  },
                },
              ],
              grid: {
                left: 20,
                right: 50,
                top: 60,
                bottom: 40,
              },
              xAxis: {
                type: "time",
                boundaryGap: false,
                data: xAxisArr,
                min: this.form.beginTime,
                max: this.form.endTime,
                axisLine: {
                  lineStyle: {
                    color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
                  },
                },
                axisLabel: {
                  color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
                  formatter: function (value, index) {
                    return utils.timestampToString(value, "MM-dd HH:mm");
                  },
                },
              },
              yAxis: yAxisOptions,
              series: seriesData,
            };
            this.myChart.setOption(this.options, true);
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
    },
    repaintChart() {
      console.log("repaintChart");
      widgetService
        .queryWidgetByName("performance", {
          beginTime: this.form.beginTime,
          endTime: this.form.endTime,
          indicatorParams: [
            {
              resourceClass: this.data.resourceClass,
              resourceId: this.data.resourceId,
              name: this.data.indicatorName,
              itemName: this.data.itemName,
              alias: this.data.alias,
              unit: this.data.unit,
              key: this.data.keyValue,
            },
          ],
        })
        .then((res) => {
          if (res.status == 200) {
            if (!res.data[0].list || res.data[0].list.length === 0) {
              return;
            }
            this.chartData = res.data[0].list[0];
            let xAxisArr = [];
            const yAxisOptions = [];
            const legendData = [];
            const seriesData = [];

            legendData.push({
              name: JSON.parse(this.chartData.config).alias,
              // 强制设置图形为圆。
              icon: "circle",
            });
            this.chartData.data &&
              this.chartData.data.length > 0 &&
              this.chartData.data.forEach((im) => {
                xAxisArr.push(im.time);
              });

            xAxisArr = Array.from(new Set(xAxisArr));
            xAxisArr.sort();
            let max = 0;
            let min = 0;
            this.chartData.data.forEach((d) => {
              if (max < d.value) {
                max = d.value;
              }
              if (min > d.value) {
                min = d.value;
              }
            });
            if (min == 0 && max == 0) {
              max = 1;
            }
            const targetUnit = this.__getTargetUnit(
              Math.max(Math.abs(max), Math.abs(min)),
              this.chartData.unit,
              this.chartData.indicatorName,
              this.chartData.indicatorItemName
            );
            yAxisOptions.push({
              type: "value",
              interval: (max - min) / 5,
              splitNumber: 5,
              min: min,
              max: max,
              position: "left",
              axisLine: {
                show: true,
                lineStyle: {
                  color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
                },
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
                formatter: (value) => {
                  if (parseFloat(value).toString() === "NaN") {
                    return value;
                  }
                  if (targetUnit) {
                    return this.__tFormatTargetUnit({
                      value,
                      unit: this.chartData.unit,
                      targetUnit,
                      indicatorName: this.chartData.indicatorName,
                      itemName: this.chartData.indicatorItemName,
                    });
                  } else {
                    return this.__indicatoItemFormatUnit({
                      value: value,
                      unit: this.chartData.unit,
                      indicatorName: this.chartData.indicatorName,
                      itemName: this.chartData.indicatorItemName,
                      fixed: 3,
                    });
                  }
                },
              },
            });
            const lineData = this.chartData.data.map((im) => ({
              value: [im.time, im.value, im.unit],
              label: {
                show: false,
              },
            }));
            let linearY = -1;
            if (lineData.find((ld) => ld.value[1] > 0)) {
              linearY = 1;
            }
            seriesData.push({
              type: "line",
              name: JSON.parse(this.chartData.config).alias,
              symbolSize: (params, data) => {
                if (params[1] != null && params[1] !== "") {
                  const dataIndex = data.dataIndex;
                  if (dataIndex == 0) {
                    //第一个点
                    if (dataIndex + 1 < lineData.length) {
                      if (
                        lineData[dataIndex + 1].value[1] == null ||
                        lineData[dataIndex + 1].value[1] === ""
                      ) {
                        return 5;
                      }
                      return 0;
                    } else {
                      // 只有一个点
                      return 5;
                    }
                  } else if (dataIndex == lineData.length - 1) {
                    // 最后一个点
                    if (dataIndex - 1 >= 0) {
                      if (
                        lineData[dataIndex - 1].value[1] == null ||
                        lineData[dataIndex - 1].value[1] === ""
                      ) {
                        return 5;
                      }
                      return 0;
                    } else {
                      // 只有一个点
                      return 0;
                    }
                  } else {
                    if (
                      (lineData[dataIndex - 1].value[1] != null &&
                        lineData[dataIndex - 1].value[1] !== "") ||
                      (lineData[dataIndex + 1].value[1] != null &&
                        lineData[dataIndex + 1].value[1] !== "")
                    ) {
                      return 0;
                    } else {
                      return 5;
                    }
                  }
                }
                return 0;
              },
              smooth: true,
              yAxisIndex: 0,
              itemStyle: {
                color: this.$$colors[0],
              },
              connectNulls: false,
              areaStyle: {
                color: {
                  type: "linear",
                  x: 0,
                  y: linearY < 0 ? 1 : 0,
                  x2: 0,
                  y2: linearY > 0 ? 1 : 0,
                  colorStops: [
                    {
                      offset: 0,
                      color: this.toColorRgba(this.$$colors[0], 0.3), // 0% 处的颜色
                    },
                    {
                      offset: 1,
                      color: this.toColorRgba(this.$$colors[0], 0), // 100% 处的颜色
                    },
                  ],
                  global: false, // 缺省为 false
                },
              },
              data: lineData,
            });

            this.options.legend.data = legendData;
            this.options.xAxis.min = this.form.beginTime;
            this.options.xAxis.max = this.form.endTime;
            this.options.xAxis.data = xAxisArr;
            this.options.yAxis = yAxisOptions;
            this.options.series = seriesData;
            this.myChart.setOption(this.options, true);
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
    },
    resize() {
      this.$nextTick(() => {
        this.myChart && this.myChart.resize();
      });
    },
    datePickerChange(val) {
      this.repaintChart();
    },
    toColorRgba(color, opacity) {
      // 16进制颜色值的正则
      const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
      // 把颜色变成小写
      let lColor = color.toLowerCase();
      if (reg.test(lColor)) {
        // 如果只有三位的值，需要转换成六位 #fff => #ffffff
        if (lColor.length == 4) {
          var colorNew = "#";
          for (var i = 1; i < 4; i += 1) {
            colorNew += lColor.slice(i, i + 1).concat(lColor.slice(i, i + 1));
          }
          lColor = colorNew;
        }
        // 处理六位的颜色值，转为RGB格式
        var colorChange = [];
        for (var i = 1; i < 7; i += 2) {
          colorChange.push(parseInt("0x" + lColor.slice(i, i + 2)));
        }
        var rgbaStr = "rgba(" + colorChange.join(",") + "," + opacity + ")";
        return rgbaStr;
      } else {
        return lColor;
      }
    },
    numUnitTransf(v) {
      if (v >= 10000 && v < 10000000) {
        v = Math.floor(v / 1000) + "K";
      } else if (v >= 10000000 && v < 10000000000) {
        v = Math.floor(v / 1000000) + "M";
      } else if (v >= 10000000000) {
        v = Math.floor(v / 1000000000) + "G";
      }
      return v;
    },
  },
};
