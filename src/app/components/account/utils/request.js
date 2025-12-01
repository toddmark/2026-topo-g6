import accountService from "@/api/systemSetting/account/accountService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryAccountList = async (config = {}) => {
  const result = { success: false, rows: [], total: 0, res: null, message: "" };

  try {
    const res = await accountService.queryAccount(config);

    if (res.status == 200) {
      const resData = getObject(res.data);

      result.success = true;
      result.rows = getArray(resData.rows);
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
