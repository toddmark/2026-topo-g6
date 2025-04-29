import ipManagementService from "@/api/ip/ipManagementService.js";
import { getObject, getArray } from "@/utils/index";
import { getStatusData } from "./index";

export const queryPage = async ({ ip, mac, queryBy, defaultSource }) => {
  const result = {
    success: false,
    res: null,
    ipStatusList: [],
    macInfoList: [],
    statusData: {},
    message: "",
  };

  try {
    let res = null;

    if (queryBy === "mac") {
      res = await ipManagementService.queryMacStatusHistory(mac);
    } else {
      // 默认根据IP查询
      res = await ipManagementService.queryIpStatusHistory(ip);
    }

    if (res.status == 200) {
      const resData = getObject(res.data);
      result.ipStatusList = getArray(resData.ipStatusList);
      result.macInfoList = getArray(resData.macInfoList);
      result.success = true;

      if (result.ipStatusList[0]) {
        result.statusData = getStatusData({
          data: result.ipStatusList[0],
          defaultSource,
        });
      }
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
