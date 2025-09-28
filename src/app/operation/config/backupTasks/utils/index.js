import { getArray } from "@/utils/index";

export const validateParams = (rule, value, callback) => {
  const params = getArray(value);

  if (params.length === 0) {
    callback("不能为空");
  } else {
    const isSomeProtocolEmpty = params.some((param) => {
      const { snmp, ssh, telnet } = param;
      return !snmp && !ssh && !telnet;
    });

    if (isSomeProtocolEmpty) {
      callback("请勾选执行方式");
    } else {
      callback();
    }
  }
};
