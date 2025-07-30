import trapSettingService from "@/api/monitor/trapSettingService.js";
import { getArray, getString } from "@/utils/index";
import utils from "@/utils/utils";
const { uuid } = utils;

export const getArchiveList = async () => {
  const result = { success: false, data: [], message: "", res: null };

  try {
    const res = await trapSettingService.getArchiveList();
    if (res.status === 200) {
      result.data = getArray(res.data).map((fileName) => {
        return { fileName: getString(fileName), id: uuid() };
      });
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const downloadArchive = async () => {
  const result = { success: false, message: "", res: null };

  try {
    const res = await trapSettingService.downloadArchive();
    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
