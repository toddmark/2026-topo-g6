import trapSettingService from "@/api/monitor/trapSettingService.js";
import metricsService from "@/api/monitor/metricsService.js";
import { getArray, getObject } from "@/utils/index.js";

export const getMetricsIfOffline = async (args = {}) => {
  const { resourceClass } = args;
  const config = {
    filters: [],
    pageNum: 1,
    pageSize: 10000,
    sort: { column: "updatedTime", order: "desc" },
    selectClass: resourceClass,
  };

  const result = { success: false, rows: null, res: null, message: "" };

  try {
    const res = await metricsService.queryMetricsList(config, true); // 获取指标详情

    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      result.success = true;
      result.rows = rows;
    } else {
      result.message = res.message;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const queryTrapInfo = async (args = {}) => {
  const { trapId, vm } = args;
  const config = {
    filters: [],
    pageNum: 1,
    pageSize: 1,
    sort: { column: "id", order: "desc" },
  };

  const filter = [
    vm.__newFilter({
      column: "trapId",
      comparison: "EQ",
      params: trapId,
    }),
  ];
  config.filters = vm.__andFilters(config.filters, filter);

  const result = { success: false, data: null, res: null, message: "" };

  try {
    const res = await trapSettingService.queryTrapList(config);

    if (res.status === 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      result.success = true;
      result.data = rows[0];
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
