import settingService from "@/api/monitor/settingService.js";
import { getString } from "@/utils/index";

export const getGlobalStormAlgorithm = async () => {
  const result = { success: false, res: null, data: "", message: "" };

  try {
    const res = await settingService.get("storm");

    if (res.status === 200) {
      result.success = true;
      result.data = getString(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const saveGlobalStormAlgorithm = async (args = {}) => {
  const { script } = args;
  const result = { success: false, res: null, message: "" };

  try {
    const res = await settingService.set("storm", script);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
