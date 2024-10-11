import Vue from "vue";
import resourceService from "@/api/cmdb/resourceService";
import { getArray, getObject } from "@/utils/index";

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
      let newItem = { ...item, _lineThrough: true };
      const ipData = ipMap[item.ip];
      const ifTargetMeta = ["database", "middleware"].some((resourceClass) =>
        vueIns.__isMeta(metaClass, resourceClass)
      );

      // 数据库、中间件
      if (ifTargetMeta) {
        // 存在ip数据
        if (ipData) {
          const targetData = ipData.find(
            (subItem) => subItem.servicePort === item.servicePort
          );

          // 如果不存在，才不去划线
          if (targetData) {
            newItem = { ...targetData, ...newItem, _lineThrough: false };
          }
        }
      } else {
        if (ipData) {
          newItem = { ...ipData[0], ...newItem, _lineThrough: false };
        }
      }

      return newItem;
    });
  }

  vueIns = null;

  return { res, ipList };
};

export const importIpUse = async ({ data, metaClass }) => {
  const ipList = getArray(data).map((item) => {
    const { bizBusiness, bizDepartment, bizUser, ip, label } = item;
    return { bizBusiness, bizDepartment, bizUser, ip, label };
  });

  const res = await resourceService.importIpUse({ data: ipList, metaClass });

  return res;
};
