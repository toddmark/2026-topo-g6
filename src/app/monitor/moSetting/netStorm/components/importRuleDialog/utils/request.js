import stormService from "@/api/monitor/netStormSetting.js";

export const importRule = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await stormService.importRule(data);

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

export const importZip = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await stormService.importZip(data);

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
