import trapSettingService from "@/api/monitor/trapSettingService.js";

export const clear = async () => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await trapSettingService.clearTrap();

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};
