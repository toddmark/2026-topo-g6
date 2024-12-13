import recordService from "@/api/discovery/recordService.js";
import { getArray, getObject, getNumber } from "@/utils/index";

export const queryOrders = async (args = {}) => {
  const result = { success: false, res: null, data: [], message: "" };

  try {
    const { recordId } = args;
    const res =
      recordId === "newDevice"
        ? await recordService.queryNewDeviceOrders({ recordId })
        : await recordService.queryOrders({ recordId });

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
  const result = { success: false, res: null, data: [], total: 0, message: "" };

  try {
    const { path: { recordId } } = args;
    const res =
      recordId === "newDevice"
        ? await recordService.queryNewDeviceMessages(args)
        : await recordService.queryMessages(args);

    if (res.status === 200) {
      result.success = true;
      result.data = getArray(res.data.rows);
      result.data = result.data.map((item) => {
        item.monitorDiscoverResultEntity = getObject(
          item.monitorDiscoverResultEntity
        );

        return item;
      });
      result.total = getNumber(res.data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
