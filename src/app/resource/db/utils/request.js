import Vue from "vue";
import resourceService from "@/api/cmdb/resourceService";
import { getObject } from "@/utils/index";

export const getByIp = async ({ list, metaClass }) => {
  const reqData = list.reduce((reqData, item) => {
    const { ip } = item;

    if (ip && !reqData.includes(ip)) {
      reqData.push(ip);
    }

    return reqData;
  }, []);

  const res = await resourceService.getByMainIp({ data: reqData, metaClass });
  let vueIns = new Vue();
  let ipList = [];

  if (res.status === 200) {
    const ipMap = getObject(res.data);

    ipList = list.map((item) => {
      let newItem = { ...item, _hasIpData: false };
      const ipData = ipMap[item.ip];
      const ifTargetMeta = ["database", "middleware"].some((resourceClass) =>
        vueIns.__isMeta(metaClass, resourceClass)
      );

      if (ipData) {
        if (ifTargetMeta) {
          const targetData = ipData.find(
            (subItem) => subItem.servicePort === item.servicePort
          );

          // 如果不存在，才不去划线
          if (!targetData) {
            newItem = { ...targetData, ...newItem, _hasIpData: true };
          }
        } else {
          newItem = { ...ipData[0], ...newItem, _hasIpData: true };
        }
      }

      return newItem;
    });
  }

  vueIns = null;

  return { res, ipList };
};
