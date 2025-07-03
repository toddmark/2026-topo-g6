import mibOidService from "@/api/monitor/mibOidService.js";
import { getObject } from "@/utils/index";

export const getOidTransferByOid = async (args = {}) => {
  const { oid } = args;
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await mibOidService.getOidTransferByOid([oid]);

    if (res.status === 200) {
      const resData = getObject(res.data);
      const oidData = resData[oid];

      result.success = true;
      result.data = oidData;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
