import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";

export const queryTree = async () => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await resourceService.tree();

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
