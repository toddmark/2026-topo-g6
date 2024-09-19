import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getArray } from "@/utils/index";

export const batchUpdate = async (data) => {
  data = getArray(data);

  const res = await ipManagementService.importIp(data);

  return res;
};
