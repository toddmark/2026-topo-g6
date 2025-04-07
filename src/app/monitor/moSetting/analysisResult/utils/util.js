const SYSTEM_UP_TIME = "system.upTime";

// 判断是否是基本信息的运行时长
const isSystemUpTime = ({ indicatorName, itemName }) => {
  return SYSTEM_UP_TIME === `${indicatorName}.${itemName}`;
};

export const formatUnit = (args = {}) => {
  let { vm, unit, indicatorName, itemName, value } = args;

  if (unit) {
    return value + unit;
  } else {
    // 判断是否是基本信息的运行时长
    if (isSystemUpTime({ indicatorName, itemName })) {
      // 是，则默认单位为 '1/100秒'
      unit = "1/100秒";

      return vm.__indicatoItemFormatUnit({
        indicatorName,
        itemName,
        value,
        unit,
      });
    } else {
      return value;
    }
  }
};
