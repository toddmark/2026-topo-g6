import alarmService from "@/api/monitor/alarmService.js";

export const recoverAlarm = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await alarmService.recoverAlarm(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const recoverAllAlarm = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await alarmService.recoverAllAlarm(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
