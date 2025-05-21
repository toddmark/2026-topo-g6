import appAccoutService from "@/api/systemSetting/account/appAccount.js";
import { getObject, getArray } from "@/utils/index";

export const querySamplingList = async (args = {}) => {
  const defaultParams = { pageSize: 10, pageNum: 1 };
  const { params = defaultParams } = args;
  const result = { success: false, res: null, list: [], message: "" };

  try {
    const res = await appAccoutService.page(params);

    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      const list = [];

      for (let row of rows) {
        if (row.ip != null && row.ip != "" && row.lastTime != null) {
          list.push({
            _data: row,
            value: row.appId,
            label: row.label,
            description: row.description,
          });
        }
      }

      result.list = list;
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
