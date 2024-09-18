import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getObject } from "@/utils/index";

export const getScanStatus = async (params = {}) => {
  const { vm, ...data } = params;
  const result = {
    result: false,
    res: null,
  };

  try {
    const res = await ipManagementService.getScanStatus(data);

    if (res.status === 200) {
      const data = getObject(res.data);
      result.result = Boolean(data.scanning);
    } else {
      vm.$errorTip(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
