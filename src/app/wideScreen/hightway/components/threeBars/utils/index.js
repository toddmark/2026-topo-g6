import * as echarts from "echarts";

export const getOption = (args = {}) => {
  const { data } = args;

  const option = {
    legend: {
      show: false,
    },
    tooltip: {},
    dataset: {
      source: data,
    },
    xAxis: {
      type: "category",
      axisLabel: {
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
        interval: 0,
        rotate: 45,
      },
    },
    yAxis: {
      axisLabel: {
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
      },
    },
    grid: {
      left: 13,
      right: 13,
      top: 12,
      bottom: 0,
      containLabel: true,
    },
    splitLine: {
      lineStyle: {
        opacity: 0.2,
        type: "dotted",
      },
    },
    series: [
      {
        type: "bar",
        showBackground: true,
        backgroundStyle: {
          color: "rgba(172,223,245,0.1)",
        },
        barWidth: 8,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
            { offset: 0, color: "rgba(9,119,199,0)" },
            { offset: 0.41, color: "rgba(9,119,199,0.69)" },
            { offset: 0.92, color: "rgba(17,204,215,0.96)" },
            { offset: 1, color: "#4CFFFF" },
          ]),
        },
      },
      {
        type: "bar",
        showBackground: true,
        backgroundStyle: {
          color: "rgba(172,223,245,0.1)",
        },
        barWidth: 8,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(
            0,
            1, // 起点：顶部 (x=0, y=0)
            0,
            0, // 终点：底部 (x=0, y=1)
            [
              { offset: 1, color: "#FEB74C" }, // 底部颜色
              { offset: 0, color: "#986E2E" }, // 顶部颜色
            ]
          ),
        },
      },
      {
        type: "bar",
        showBackground: true,
        backgroundStyle: {
          color: "rgba(172,223,245,0.1)",
        },
        barWidth: 8,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(
            0,
            1, // 起点：顶部 (x=0, y=0)
            0,
            0, // 终点：底部 (x=0, y=1)
            [
              { offset: 0, color: "#982D2D" }, // 顶部颜色
              { offset: 1, color: "#FE4C4C" }, // 底部颜色
            ]
          ),
        },
      },
    ],
  };

  return option;
};
