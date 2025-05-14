import communicationService from "@/api/systemSetting/communication/communicationService.js";
import { getObject, tryParse } from "@/utils/index";

export const queryDeskChannel = async () => {
  const result = { success: false, res: null, data: null, message: null };

  try {
    // 请求桌面配置
    const res = await communicationService.queryByCode({ code: "websocket" });

    if (res.status === 200) {
      const resData = getObject(res.data);
      resData.property = tryParse(resData.property, [], false);

      result.success = true;
      result.data = resData;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
