import healthRuleService from "@/api/operation/healthRuleService.js";
import healthReportService from "@/api/operation/healthReportService.js";
import { getObject, getArray, tryParse } from "@/utils/index";

export const getRule = async (args = {}) => {
  const result = { success: false, data: null, message: "", res: null };

  try {
    const { id } = args;
    const res = await healthRuleService.getRule(id);

    if (res.status == 200) {
      result.data = getObject(res.data);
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
    const res = await healthReportService.queryReports(config);

    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      const target = getObject(rows[0]);

      if (target.ruleInfo) {
        const ruleInfo = tryParse(target.ruleInfo, null);

        if (ruleInfo) {
          result.data = ruleInfo;
          result.success = true;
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
    message: "",
  };
  const { reportId, id, vm } = args;

  if (vm.__isNotEmpty(reportId)) {
    const recordResult = await queryRecordList({ reportId, vm });

    if (recordResult.data) {
      result.data = recordResult.data;
      result.success = true;
      result.res = recordResult.res;
      return result;
    }
  }

  if (vm.__isNotEmpty(id)) {
    const ruleResult = await getRule({ id });

    if (ruleResult.data) {
      result.data = ruleResult.data;
      result.success = true;
      result.res = ruleResult.res;
      return result;
    } else {
      result.message = ruleResult.message;
    }
  }

  return result;
};
