import alarmService from "@/api/monitor/alarmService.js";

export const deleteAlarm = async ({ ids }) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await alarmService.deleteAlarm(ids.join(","));

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const deleteAllAlarms = async ({ alarmType }) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await alarmService.deleteAllAlarms({ alarmType });

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const downloadAlarmRow = async ({ id }) => {
  return alarmService.downloadAlarmRow({ id });
};
