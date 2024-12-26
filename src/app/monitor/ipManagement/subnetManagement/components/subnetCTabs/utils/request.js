import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getObject } from "@/utils/index";

export const getScanStatus = async (params = {}) => {
  const { vm, ...data } = params;
  const result = {
    result: {},
    res: null,
  };

  try {
    const res = await ipManagementService.getScanStatus(data);

    if (res.status === 200) {
      result.result = getObject(res.data);
    } else {
      vm.$errorTip(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
