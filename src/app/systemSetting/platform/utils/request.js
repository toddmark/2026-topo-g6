import { tryParse } from "@/utils/index";
import platformService from "@/api/systemSetting/platform/platformService";

// 查询平台信息
export const getPlatformInfo = async () => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await platformService.getPlatformInfo();

    if (res.status === 200) {
      result.success = true;
      result.data = tryParse(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

// 保存平台信息
export const savePlatformInfo = async (data) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await platformService.savePlatformInfo(data);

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
