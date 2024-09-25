import resourceService from "@/api/cmdb/resourceService";
import { getArray } from "@/utils/index";

export const batchUpdate = async (data) => {
  const ipList = getArray(data);

  const res = await resourceService.batchUpdate(ipList);

  return res;
};
