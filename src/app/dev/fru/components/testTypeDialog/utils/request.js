import fruContentService from "@/api/dev/fruContentService";
import { getObject } from "@/utils/index";

export const test = async ({ data }) => {
  const result = { success: false, res: null, result: "", message: "" };

  try {
    const res = await fruContentService.test(data);

    if (res.status === 200) {
      const resData = getObject(res.data);
      result.result = resData.result;
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
