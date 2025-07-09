import ipRuleService from "@/api/monitor/ipRuleService.js";
import { getObject, getArray } from "@/utils/index";

export const querySettings = async () => {
  const result = {
    success: false,
    res: null,
    data: null,
    tcpPortOptions: [],
    message: null,
  };

  try {
    // 请求桌面配置
    const res = await ipRuleService.getConfig();

    if (res.status === 200) {
      const resData = getObject(res.data);
      resData.tcpPorts = getArray(resData.tcpPorts);
      resData.tcpPorts.forEach((p) => {
        const reg = /^[0-9]+$/;
        if (reg.test(p)) {
          result.tcpPortOptions.push({
            label: p,
            value: p,
          });
        }
      });

      result.success = true;
      result.data = resData;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const saveSettings = async (reqData) => {
  const result = { success: false, res: null, message: null };

  try {
    // 请求桌面配置
    const res = await ipRuleService.setConfig(reqData);

    if (res.status === 200) {
      result.success = true;
      result.res = res;
      result.message = res.message;
    }
  } catch (err) {
    result.message = `保存失败：${err.message}`;
  }

  return result;
};
