import recordService from "@/api/discovery/recordService.js";
import { getArray, getObject, getNumber } from "@/utils/index";

export const queryOrders = async (args = {}) => {
  const result = { success: false, res: null, data: [], message: "" };

  try {
    const { recordId } = args;
    const res = await recordService.queryNewDeviceOrders({ recordId });

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const queryMessages = async (args = {}) => {
  const result = { success: false, res: null, data: [], message: "" };

  try {
    const res = await recordService.queryNewDeviceByDataId(args);

    if (res.status === 200) {
      result.success = true;
      result.data = getArray(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
