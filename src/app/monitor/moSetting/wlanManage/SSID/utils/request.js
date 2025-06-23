import wlanService from "@/api/monitor/wlanService";
import { getObject, getArray, getNumber } from "@/utils/index";
import utils from "@/utils/utils";
const { uuid } = utils;

export const querySsidList = async (config) => {
  const result = { success: false, res: null, data: [], total: 0, message: "" };

  try {
    const res = await wlanService.querySsidList(config);

    if (res.status == 200) {
      const resData = getObject(res.data);
      result.data = getArray(resData.rows).map((item) => {
        return {
          ...item,
          _id: uuid(),
        };
      });
      result.total = getNumber(resData.total);
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
