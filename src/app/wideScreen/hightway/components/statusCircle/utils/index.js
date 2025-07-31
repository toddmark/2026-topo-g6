import * as echarts from "echarts";

export const getOption = (args = {}) => {
  const data = args.data.map((a) => {
    return {
      value: a.value,
      itemStyle: {
        color: a.color,
        shadowBlur: 200,
        shadowColor: "rgba(0, 0, 0, 0.5)",
      },
    };
  });

  const option = {
    legend: {
      show: false,
    },
    series: [
      {
        name: "ResourceCount",
        type: "pie",
        silent: true,
        radius: ["75%", "100%"],
        avoidLabelOverlap: false,
        startAngle: 230,
        itemStyle: {
          borderColor: "#000",
          borderWidth: 1,
        },
        label: {
          show: false,
        },
        emphasis: {
          disabled: true,
        },
        data,
      },
    ],
  };

  return option;
};
