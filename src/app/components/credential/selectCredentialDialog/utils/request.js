import credentialService from "@/api/monitor/credentialService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryPage = async ({ config }) => {
  const result = { success: false, res: null, data: [], total: 0, message: "" };

  try {
    const res = await credentialService.page(config);

    if (res.status == 200) {
      const resData = getObject(res.data);
      result.data = getArray(resData.rows);
      result.total = getNumber(resData.total);
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    result.message = err;
  }

  return result;
};
