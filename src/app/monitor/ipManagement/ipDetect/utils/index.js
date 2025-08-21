// 判断端口是否比65535小，包括数字和字符串
const isPortLessThan65535 = (port) => {
  if (typeof port === "number") {
    return port <= 65535;
  } else if (typeof port === "string") {
    return /^\d+$/.test(port) && Number(port) <= 65535;
  }

  return false;
};

export const getFilteredPorts = ({ list }) => {
  return list.filter(isPortLessThan65535);
};

export const ifAllVerificationPassed = ({ list }) => {
  return list.every(isPortLessThan65535);
};
