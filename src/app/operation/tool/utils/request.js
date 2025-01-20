import toolService from "@/api/operation/toolService.js";
import { getArray } from "@/utils/index";

export const queryTools = async () => {
  const result = { success: false, res: null, data: [], message: "" };

  try {
    const res = await toolService.getTools();

    if (res.status === 200) {
      const all = getArray(res.data);
      result.success = true;
      result.data = all;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
