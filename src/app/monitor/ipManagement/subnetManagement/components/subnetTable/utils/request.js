import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getArray, getObject, getNumber } from "@/utils/index";

export const queryList = async (config) => {
  const result = { list: [], total: 0, res: null };

  try {
    const res = await ipManagementService.getSubnetList(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      const total = getNumber(data.total);
      result.list = rows;
      result.total = total;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
