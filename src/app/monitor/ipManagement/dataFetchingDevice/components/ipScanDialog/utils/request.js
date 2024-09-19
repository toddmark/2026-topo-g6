import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getString } from "@/utils/index";

export const queryIpScan = async (params = {}) => {
  const { vm } = params;
  const result = {
    result: "OFF",
    res: null,
  };

  try {
    const res = await ipManagementService.getConfigStatus();

    if (res.status === 200) {
      const data = getString(res.data, "OFF");
      result.result = data;
    } else {
      vm.$errorTip(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const save = async (params = {}) => {
  const result = { res: null, result: false, message: "保存失败" };

  try {
    const res = await ipManagementService.updateConfigStatus(params);
    if (res.status === 200) {
      result.result = true;
    } else {
      throw new Error(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message += `：${err}`;
    }
  }

  return result;
};
