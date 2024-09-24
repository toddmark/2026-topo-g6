import resourceService from "@/api/cmdb/resourceService";
import { getArray } from "@/utils/index";

export const batchUpdate = async (data) => {
  data = getArray(data);
  const ipList = data.reduce((ipList, item) => {
    if (item._hasIpData) {
      const newItem = { ...item };
      delete newItem._hasIpData;
      ipList.push(newItem);
    }

    return ipList;
  }, []);

  const res = await resourceService.batchUpdate(ipList);

  return res;
};
