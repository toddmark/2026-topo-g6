import { keyMap } from "./config";

export const getEchartsOptions = ({ vm, data, resourceType, name }) => {
  const { key, unit } = keyMap[resourceType][name];
  const list = data.map((item) => {
    let value = item[key];

    if (unit === "%") {
      value = parseInt(value * 100) / 100;
    }

    return [item.time, value];
  });

  const fontColor = vm.$$theme == "dark" ? "#FFFFFF" : "#262626";

  return {
    grid: {
      top: 8,
      left: 20,
      right: 20,
      containLabel: true,
    },
    tooltip: {
      trigger: "axis", // 鼠标悬停触发的类型，这里使用坐标轴触发
      formatter: function (params) {
        // 自定义 tooltip 的显示内容
        const date = new Date(params[0].value[0]); // 获取时间戳
        const value = params[0].value[1]; // 获取数据值
        return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}<br/>${value}${unit}`;
      },
    },
    xAxis: {
      type: "time",
      boundaryGap: false,
      axisLabel: {
        color: fontColor,
        formatter: function (value) {
          const date = new Date(value);
          const year = date.getFullYear();
          const month = (date.getMonth() + 1).toString().padStart(2, "0");
          const day = date.getDate().toString().padStart(2, "0");
          const hours = date.getHours().toString().padStart(2, "0");
          const minutes = date.getMinutes().toString().padStart(2, "0");
          const seconds = date.getSeconds().toString().padStart(2, "0");
          return `${month}-${day} ${hours}:${minutes}`;
        },
      },
    },
    yAxis: {
      type: "value",
      // name: `单位：${unit}`, // 设置纵坐标的单位
      // nameLocation: "end", // 设置单位显示在纵坐标的上方
      // nameGap: 10, // 单位与坐标轴的距离
      nameTextStyle: {
        color: fontColor,
      },
      axisLabel: {
        color: fontColor,
        formatter: `{value} ${unit}`, // 这里可以定义格式化
      },
    },
    series: [
      {
        data: list,
        type: "line",
      },
    ],
    dataZoom: [
      {
        type: "slider", // 在底部显示滑动条
        show: true,
        xAxisIndex: 0, // 应用于 x 轴
        start: 0, // 初始显示数据范围的起始百分比
        end: 100, // 初始显示数据范围的结束百分比
      },
      {
        type: "inside", // 支持鼠标缩放
        xAxisIndex: 0,
        start: 0,
        end: 100,
      },
    ],
  };
};
