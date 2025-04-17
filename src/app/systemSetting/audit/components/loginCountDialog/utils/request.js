import auditService from "@/api/systemSetting/audit/auditService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryList = async (data) => {
  const result = { success: false, list: [], res: null, message: "" };

  try {
    const res = await auditService.accountSessionDetail(data);

    if (res.status === 200) {
      result.success = true;
      const resData = getObject(res.data);
      result.list = getArray(resData.rows);
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
