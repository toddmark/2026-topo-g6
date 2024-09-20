import resourceService from "@/api/cmdb/resourceService";
import { getObject } from "@/utils/index";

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
