import strangerTaskService from "@/api/dev/strangerTaskService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryList = async (config) => {
  const result = { success: false, res: null, list: [], total: 0, message: "" };

  try {
    const res = await strangerTaskService.page(config);

    if (res.status === 200) {
      result.success = true;
      const data = getObject(res.data);
      result.list = getArray(data.rows).map((row) => {
        row.plan = getObject(row.plan);
        return row;
      });
      result.total = getNumber(data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.log(err);
    result.message = err;
  }

  return result;
};
