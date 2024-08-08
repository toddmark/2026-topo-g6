import resourceService from "@/api/cmdb/resourceService";
import { getObject, getArray } from "@/utils/index";

export const getByIp = async (list) => {
  const reqData = list.reduce((reqData, item) => {
    if (item.ip) {
      reqData.push(item.ip);
    }

    return reqData;
  }, []);

  const res = await resourceService.getByMainIp(reqData);
  let ipList = [];

  if (res.status === 200) {
    const ipMap = getObject(res.data);

    ipList = list.map((item) => {
      let newItem = { ...item, _hasIpData: false };
      const ipData = ipMap[item.ip];

      if (ipData) {
        newItem = { ...ipData, ...newItem, _hasIpData: true };
      }

      return newItem;
    });
  }

  return { res, ipList };
};

export const batchUpdate = async (data) => {
  data = getArray(data);
  const ipList = data.reduce((ipList, item) => {
    if (item._hasIpData) {
      const { ip } = item;
      const newItem = { ...item };
      delete newItem._hasIpData;
      ipList.push(newItem);
    }

    return ipList;
  }, []);

  const res = await resourceService.batchUpdate(ipList);

  return res;
};
