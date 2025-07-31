import * as echarts from "echarts";

export const getOption = (args = {}) => {
  const { data, date } = args;

  const option = {
    tooltip: {
      trigger: "axis",
      position: function (pt) {
        return [pt[0], "10%"];
      },
    },
    xAxis: {
      type: "category",
      boundaryGap: true,
      data: date,
      interval: "auto",
      axisLabel: {
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
        rotate: 45,
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        fontWeight: 400,
        fontSize: 14,
        color: "#ffffff",
        lineHeight: 22,
      },
    },
    legend: {
      show: false,
    },
    grid: {
      top: 12,
      left: 35,
      right: 13,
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
        name: "",
        type: "line",
        symbol: "none",
        sampling: "lttb",
        itemStyle: {
          color: "#FF574C",
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: "rgba(255,87,76,0.2)",
            },
            {
              offset: 1,
              color: "rgba(255,87,76,0)",
            },
          ]),
        },
        data: data,
      },
    ],
  };

  return option;
};
