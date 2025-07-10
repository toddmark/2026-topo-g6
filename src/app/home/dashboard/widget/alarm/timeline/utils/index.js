import { getString, getObject } from "@/utils/index";

export const getAlarmWhitelisted = (args = {}) => {
  const detectorExpression = getObject(args.detectorExpression);
  const ip = getString(detectorExpression.ip).trim();
  const mac = getString(detectorExpression.mac).trim();
  const linkIp = getString(detectorExpression.linkIp).trim();
  const linkPort = getString(detectorExpression.linkPort).trim();

  let result = "";

  if (ip) {
    result = `[${ip}]`;
  }

  if (mac) {
    result += `[${mac}]`;
  }

  if (linkIp) {
    result += `[${linkIp}]`;
  }

  if (linkPort) {
    result += `[${linkPort}]`;
  }

  result = result || "--";

  return result;
};

export const getIpAlarmCurrentValue = (args = {}) => {
  const { alarmValue } = args;
  let result = "";

  if (alarmValue != null && alarmValue != "") {
    const ipAlarmValue = JSON.parse(alarmValue);
    const ip = getString(ipAlarmValue.ip).trim();
    const mac = getString(ipAlarmValue.mac).trim();
    const linkIp = getString(ipAlarmValue.linkIp).trim();
    const linkPort = getString(ipAlarmValue.linkPort).trim();

    if (ip) {
      result = `[${ip}]`;
    }

    if (mac) {
      result += `[${mac}]`;
    }

    if (linkIp) {
      result += `[${linkIp}]`;
    }

    if (linkPort) {
      result += `[${linkPort}]`;
    }
  }

  result = result || "--";

  return result;
};
