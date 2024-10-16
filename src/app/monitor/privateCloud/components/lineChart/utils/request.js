import cloudService from "@/api/monitor/cloudService.js";
import { getArray } from "@/utils/index";

export const queryChart = async ({ params }) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await cloudService.queryCloudData(params);

    if (res.status === 200) {
      result.success = true;
      result.data = getArray(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
