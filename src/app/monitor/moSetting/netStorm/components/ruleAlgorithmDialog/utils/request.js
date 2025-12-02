import stormService from "@/api/monitor/netStormSetting.js";
import settingService from "@/api/monitor/settingService.js";
import { getObject, getString } from "@/utils/index";

export const getRuleStormAlgorithm = async (args = {}) => {
  const { ruleId } = args;
  const result = { success: false, res: null, data: "", message: "" };

  try {
    const res = await stormService.getInfo(ruleId);

    if (res.status === 200) {
      const resData = getObject(res.data);
      resData.ruleScript = getString(resData.ruleScript);

      result.success = true;
      result.data = resData;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const saveRuleStormAlgorithm = async (args = {}) => {
  const { data } = args;
  const result = { success: false, res: null, message: "" };

  try {
    const res = await stormService.edit(data);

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
