const SYSTEM_UP_TIME = "system.upTime";

// 判断是否是基本信息的运行时长
const isSystemUpTime = ({ indicatorName, itemName }) => {
  return SYSTEM_UP_TIME === `${indicatorName}.${itemName}`;
};

const subValue = (args = {}) => {
  let { value, subLength = 15 } = args;

  if (typeof value === "number") {
    value = String(value);
  }

  if (typeof value === "string") {
    return value.length > subLength
      ? value.substr(0, subLength) + "..."
      : value;
  } else {
    return value;
  }
};

export const formatUnit = (args = {}) => {
  let formattedValue = "";
  let { vm, unit, indicatorName, itemName, value } = args;

  if (unit) {
    formattedValue = value + unit;
  } else {
    // 判断是否是基本信息的运行时长
    if (isSystemUpTime({ indicatorName, itemName })) {
      // 是，则默认单位为 '1/100秒'
      unit = "1/100秒";

      formattedValue = vm.__indicatoItemFormatUnit({
        indicatorName,
        itemName,
        value,
        unit,
      });
    } else {
      formattedValue = value;
    }
  }

  return formattedValue;
};

export const getLevel3Text = (args = {}) => {
  let text = "";
  const { vm, nodeInfo } = args;

  if (nodeInfo.nodeLevel === 3) {
    text = "详情";

    if (nodeInfo.type === "COUNT") {
      text = nodeInfo.value;
    } else if (nodeInfo.type === "SINGLE") {
      const {
        value,
        unit,
        item: itemName,
        params: { indicator: indicatorName },
      } = nodeInfo;
      text = formatUnit({ vm, indicatorName, itemName, value, unit });
    }
  }

  return text;
};

export const getLevel3EllipsisText = (args = {}) => {
  const originalText = getLevel3Text(args);
  return subValue({ value: originalText });
};
