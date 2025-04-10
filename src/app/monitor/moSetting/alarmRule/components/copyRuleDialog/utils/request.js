import alarmRuleService from "@/api/monitor/alarmRuleService.js";

export const copyAlarmRule = async (params = {}) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await alarmRuleService.copyAlarmRule(params);

    if (res.status === 200) {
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
