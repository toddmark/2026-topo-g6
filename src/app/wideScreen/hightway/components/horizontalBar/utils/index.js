import * as echarts from "echarts";
import { getArray } from "@/utils/index";

export const getOption = (args = {}) => {
  const { labels } = args;
  let list = [...getArray(args.list)].sort((a, b) => b - a);

  const option = {
    tooltip: {},
    xAxis: {
      max: "dataMax",
      axisLabel: {
        formatter: function (value) {
          return value < 0 ? -value : value;
        },
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        lineStyle: {
          opacity: 0.2,
          type: "dotted",
        },
      },
    },
    yAxis: {
      type: "category",
      data: labels,
      inverse: true,
      animationDuration: 300,
      animationDurationUpdate: 300,
      axisTick: {
        show: false,
      },
      axisLabel: {
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
      },
    },
    series: [
      {
        name: "",
        type: "bar",
        showBackground: true,
        backgroundStyle: {
          color: "rgba(172,223,245,0.1)",
        },
        label: {
          show: false,
        },
        emphasis: {
          disabled: true,
        },
        barWidth: 8,
        data: list,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: "rgba(9,119,199,0)" },
            { offset: 0.41, color: "rgba(9,119,199,0.69)" },
            { offset: 0.92, color: "rgba(17,204,215,0.96)" },
            { offset: 1, color: "#4CFFFF" },
          ]),
        },
      },
      {
        name: "lines-right",
        type: "lines",
        silent: true,
        coordinateSystem: "cartesian2d",
        effect: {
          show: true,
          period: 2.5,
          trailLength: 0.5, //控制拖尾长度
          symbolSize: 10,
          symbol: "rect",
          loop: true,
          color: "rgba(255,255,255,1)", //流光颜色
        },
        lineStyle: {
          width: 0,
          opacity: 0.6,
          curveness: 0,
        },
        z: 99,
        data: list.map((item, index) => {
          return {
            coords: [
              [0, index],
              [item, index],
            ],
          };
        }),
      },
    ],
    legend: {
      show: false,
    },
    grid: {
      top: 0,
      left: 13,
      right: 13,
      bottom: 0,
      containLabel: true,
    },
    animationDuration: 0,
    animationDurationUpdate: 3000,
    animationEasing: "linear",
    animationEasingUpdate: "linear",
  };

  return option;
};
