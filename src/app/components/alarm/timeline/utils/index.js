import { getEnum, getArray } from "@/utils/index";
import utils from "@/utils/utils.js";

const isToday = ({ time }) => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const currentDay = currentDate.getDate();
  const yesterdayDate = new Date(currentDate.getTime() - 86400000);
  const yesterdayYear = yesterdayDate.getFullYear();
  const yesterdayMonth = yesterdayDate.getMonth() + 1; // 注意月份是从 0 开始计算的，所以要加 1
  const yesterdayDay = yesterdayDate.getDate();
  const targetDate = new Date(time);
  const targetYear = targetDate.getFullYear();
  const targetMonth = targetDate.getMonth() + 1;
  const targetDay = targetDate.getDate();
  if (
    currentYear === targetYear &&
    currentMonth === targetMonth &&
    currentDay === targetDay
  ) {
    // 今天
    return 0;
  } else if (
    yesterdayYear === targetYear &&
    yesterdayMonth === targetMonth &&
    yesterdayDay === targetDay
  ) {
    return -1;
  } else {
    return -2;
  }
};

const formatterTime = ({ time, formatter }) => {
  if (!time) {
    return "";
  }
  if (formatter != null && formatter != "") {
    return utils.timestampToString(time, formatter);
  }
  return utils.timestampToString(time, "YYYY-MM-dd HH:mm:ss");
};

export const formateDate = ({ time }) => {
  return isToday({ time }) === 0 || isToday({ time }) === -1
    ? formatterTime({ time, formatter: "HH:mm:ss" })
    : formatterTime({ time });
};

const getAlarmLevelCount = (args = {}) => {
  const { list = [] } = args;
  const alarmLevelCount = list.reduce((acc, item) => {
    acc[item.alarmLevel] = (acc[item.alarmLevel] || 0) + 1;
    return acc;
  }, {});
  return alarmLevelCount;
};

export const getAlarmLevelOptions = (args = {}) => {
  const { list = [] } = args;
  const alarmLevelCount = getAlarmLevelCount({ list });

  const alarmLevelOptions = getEnum("monitor_detector_level")
    .options.map((option) => {
      const alarmLevel = parseInt(option.value);

      return {
        id: option.id,
        label: option.label,
        value: alarmLevel,
        count: alarmLevelCount[alarmLevel] || 0,
      };
    })
    .sort((a, b) => b.value - a.value);

  return alarmLevelOptions;
};
