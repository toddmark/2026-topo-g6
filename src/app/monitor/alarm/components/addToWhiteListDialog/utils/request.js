import ipManagementService from "@/api/monitor/ipManagementService";
import { getReqData } from "./index";

export const save = async (args = {}) => {
  const result = { success: false, res: null, message: "" };
  const reqData = getReqData({ list: args.list });
  const res = await ipManagementService.addWhiteListFromAlarm(reqData);

  if (res.status === 200) {
    result.success = true;
  }

  result.res = res;
  result.message = res.message;

  return result;
};
