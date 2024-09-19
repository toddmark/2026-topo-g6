import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryList = async (config) => {
  const result = {
    list: [],
    total: 0,
    res: null,
  };

  try {
    const res = await ipManagementService.querySubnetIp(config);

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

export const exportResource = async ({ data }) => {
  const config = {
    pageNum: 1,
    pageSize: 100000,
    filters: [],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
    ...data,
  };

  try {
    await ipManagementService.exportIp(config);
  } catch (err) {
    console.error(err);
  }
};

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

  const res = await ipManagementService.importIp(ipList);

  return res;
};
