import alarmService from "@/api/monitor/alarmService.js";

export const importAlarm = async (args = {}) => {
  const { data } = args;
  const result = { success: false, res: null, message: "" };

  try {
    const res = await alarmService.importAlarm(data);

    if (res.status == 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
