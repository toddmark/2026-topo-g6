import { getString } from "@/utils/index";

export const getIpAlarmCurrentValue = (args = {}) => {
  const { alarmValue } = args;
  let result = "--";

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

  return result;
};
