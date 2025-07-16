const SYSTEM_UP_TIME = "system.upTime";

// 判断是否是基本信息的运行时长
const isSystemUpTime = ({ indicatorName, itemName }) => {
  return SYSTEM_UP_TIME === `${indicatorName}.${itemName}`;
};
