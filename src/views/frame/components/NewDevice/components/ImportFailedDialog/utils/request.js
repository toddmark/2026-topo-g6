import recordService from "@/api/discovery/recordService.js";
import { getArray, getObject, getNumber } from "@/utils/index";

export const queryFailedList = async (args = {}) => {
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await recordService.queryNewDeviceFailedList(args);

    if (res.status === 200) {
      result.success = true;
      const data = getObject(res.data);
      result.page = getArray(data.rows);
      result.total = getNumber(data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
