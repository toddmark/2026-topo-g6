import alarmService from "@/api/monitor/alarmService.js";
import { getObject, getNumber, getArray } from "@/utils/index";

export const queryHistoryList = async (args = {}) => {
  const { config, vm } = args;
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await alarmService.queryAlarmList(config);

    if (res.status === 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);
      const total = getNumber(resData.total);

      rows.forEach((item) => {
        item.duration = vm.__formatDuration(item.alarmTime, item.recoverTime);
      });

      result.success = true;
      result.page = rows;
      result.total = total;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
