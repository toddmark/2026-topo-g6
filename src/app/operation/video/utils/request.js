import videoRuleService from "@/api/operation/videoRuleService.js";
import videoReportService from "@/api/operation/videoReportService.js";
import { getObject, getArray, tryParse } from "@/utils/index";

export const getRule = async (args = {}) => {
  const result = { success: false, data: null, message: "", res: null };

  try {
    const { id } = args;
    const res = await videoRuleService.getRule(id);

    if (res.status == 200) {
      result.data = res.data;
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

export const queryRecordList = async (args = {}) => {
  const { reportId, vm } = args;
  const result = {
    success: false,
    res: null,
    data: null,
    total: 0,
    message: "",
  };
  const config = { pageNum: 1, pageSize: 10000 };
  config.filters = [
    vm.__newFilter({ column: "id", comparison: "EQ", params: reportId }),
  ];

  try {
    const res = await videoReportService.queryRecordList(config);

    if (res.status == 200) {
      result.success = true;

      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      const target = getObject(rows[0]);

      if (target.ruleConfig) {
        const ruleConfig = tryParse(target.ruleConfig, null);

        if (ruleConfig) {
          result.data = ruleConfig;
        }
      }
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

export const queryRuleData = async (args = {}) => {
  const result = {
    success: false,
    res: null,
    data: null,
    total: 0,
    message: "查询数据失败",
  };
  const { reportId, id, vm } = args;

  if (vm.__isNotEmpty(reportId)) {
    const recordResult = await queryRecordList({ reportId, vm });

    if (recordResult.success) {
      if (recordResult.data) {
        return recordResult;
      }
    }
  }

  if (vm.__isNotEmpty(id)) {
    const ruleResult = await getRule({ id });
    return ruleResult;
  }

  return result;
};
