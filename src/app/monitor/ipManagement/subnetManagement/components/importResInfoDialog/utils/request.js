import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getArray } from "@/utils/index";

export const batchUpdate = async (data) => {
  const ipList = getArray(data);

  const res = await ipManagementService.importIp(ipList);

  return res;
};
