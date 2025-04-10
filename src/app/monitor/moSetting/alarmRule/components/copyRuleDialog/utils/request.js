import alarmRuleService from "@/api/monitor/alarmRuleService.js";
import moTemplateService from "@/api/monitor/moTemplateService.js";
import { getObject, getArray } from "@/utils/index";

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

export const queryTempOptions = async (params = {}) => {
  const result = { success: false, data: [], res: null, message: "" };

  try {
    const { resourceClass } = params;
    const res = await moTemplateService.queryTemplateList({
      filters: [],
      pageNum: 1,
      pageSize: 100,
      resourceClass,
    });

    if (res.status === 200) {
      const resData = getObject(res.data);
      const templateList = getArray(resData.rows);
      const templateOptions = templateList.map((item) => {
        return {
          label: item.label,
          value: item.id,
          isDefault: item.isDefault,
        };
      });
      result.data = templateOptions;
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
