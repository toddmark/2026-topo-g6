export const formatNumber = (input) => {
  // 检查输入是否为有效数字
  if (typeof input !== "number" && typeof input !== "string") {
    return [0, 0, 0, 0];
  }

  // 尝试转换为数字
  const num = Number(input);

  // 检查是否为有效数字（非NaN）且为非负整数
  if (isNaN(num) || num < 0 || !Number.isInteger(num)) {
    return [0, 0, 0, 0];
  }

  // 处理大于9999的数字
  if (num > 9999) {
    return [9, 9, 9, 9];
  }

  // 转换为4位数字符串并补零
  const str = num.toString().padStart(4, "0");

  // 分割为数字数组
  return str.split("").map(Number);
};
