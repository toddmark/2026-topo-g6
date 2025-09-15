import { getArray } from "@/utils/index";

// 判断列表中是否包含小数，需要注意数据为空的情况以及数据是数字内容的字符串，返回true或false
export const isDataHasDecimal = (args = {}) => {
  const data = getArray(args.data)

  return data.some((item) => {
    if (item.value === null || item.value === undefined || item.value === "") {
      return false;
    }

    const value = Number(item.value);
    return !isNaN(value) && value % 1 !== 0;
  });
};

export const getYAxisInterval = (args = {}) => {
  const { max, min, isHasDecimal } = args;
  let interval = null;

  // 如果包含小数，需要将间隔设置为小数
  if (isHasDecimal) {
    interval = (max - min) / 5;
  } else {
    // 否则，需要将间隔设置为整数
    interval = Math.ceil((max - min) / 5);
  }

  return interval;
};

export const isTimeUnit = (args = {}) => {
  const timeUnit = ["ms", "s", "秒"];
  const { row } = args;
  const { unit } = row;
  const ifTimeUnit = timeUnit.includes(unit);

  return ifTimeUnit;
};
