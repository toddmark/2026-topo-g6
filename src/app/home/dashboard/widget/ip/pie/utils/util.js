export const getToolbox = () => {
  return {
    show: false,
  };
};

export const getTooltip = (args = {}) => {
  return {
    className: "port-detail-tooltip",
    formatter(param) {
      if (param == null) {
        return "";
      }
      return `
        ${labelMap[param.data.name]}：${param.data.value}<br/>
      `;
    },
  };
};

export const getLegend = (args = {}) => {
  const { theme } = args;
  const color = theme == "dark" ? "#FFFFFF" : "#262626";

  return {
    show: false,
    type: "scroll",
    pageTextStyle: { color },
    textStyle: { color },
  };
};

export const getGraphic = (args = {}) => {
  const { theme, sum } = args;
  const color =
    theme == "dark" ? "rgba(255, 255, 255, 1)" : "rgba(38, 38, 38, 1)";

  return {
    type: "group",
    left: "center",
    top: "center",
    children: [
      {
        // 图形中间文字
        type: "text",
        left: "center",
        top: "bottom",
        style: {
          text: sum,
          lineHeight: 32,
          fontSize: 32,
          fontWeight: 600,
          fill: color,
          textVerticalAlign: "bottom",
        },
      },
      {
        // 图形中间文字
        type: "text",
        left: "center",
        top: "top",
        style: {
          text: "IP总数",
          lineHeight: 20,
          fontSize: 14,
          fontWeight: 400,
          fill:
            theme === "dark"
              ? "rgba(255, 255, 255, 0.8)"
              : "rgba(38, 38, 38, 0.8)",
          textVerticalAlign: "top",
        },
      },
    ],
  };
};

const colorMap = {
  offlineCount: "#C5C5C5",
  onlineCount: "#52BC47",
  unknownCount: "#358BEE",
};
const labelMap = {
  offlineCount: "离线IP数",
  onlineCount: "在线IP数",
  unknownCount: "未检测IP数",
};

export const getSeries = (args = {}) => {
  const { countData, theme } = args;
  const countKeys = ["offlineCount", "onlineCount", "unknownCount"];

  return [
    {
      type: "pie",
      center: ["50%", "50%"],
      radius: ["48%", "70%"],
      itemStyle: {
        borderColor: "#fff",
        borderWidth: 2,
      },
      data: countKeys.map((key) => {
        const newItem = {
          value: countData[key],
          name: key,
          data: countData,
        };
        const color = colorMap[key];

        if (color) {
          newItem.itemStyle = {
            color,
          };
        }

        return newItem;
      }),
      top: 15,
      bottom: 15,
      label: {
        show: true,
        color: theme == "dark" ? "#FFFFFF" : "#262626",
        formatter(param) {
          if (param == null) {
            return "";
          }
          return labelMap[param.data.name] + "：" + param.data.value;
        },
      },
    },
  ];
};
