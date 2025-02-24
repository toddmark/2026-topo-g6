import fruContentService from "@/api/dev/fruContentService.js";
import { getObject, getArray, getNumber } from "@/utils/index";

export const getPage = async ({ config }) => {
  const result = { success: false, res: null, data: [], total: 0, message: "" };

  try {
    const res = await fruContentService.getPage(config);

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

export const deleteRequest = async ({ ids }) => {
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    const res = await fruContentService.toDelete(ids);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};
