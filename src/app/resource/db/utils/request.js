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
      let newItem = { ...item, _lineThrough: true };
      const ipData = ipMap[item.ip];
      const ifTargetMeta = ["database", "middleware", "ipDevice"].some((resourceClass) =>
        vueIns.__isMeta(metaClass, resourceClass)
      );

      // 数据库、中间件、IP设备
      if (ifTargetMeta) {
        // 存在ip数据
        if (ipData) {
          // 数据库、中间件
          const ifDatabaseOrMiddleware = ["database", "middleware"].some((resourceClass) =>
            vueIns.__isMeta(metaClass, resourceClass)
          )
          if(ifDatabaseOrMiddleware) {
            const targetData = ipData.find(
              (subItem) => subItem.servicePort === item.servicePort
            );

            // 如果不存在，才不去划线
            if (!targetData) {
              newItem._lineThrough = false;
            }

          } else { // IP存在则划线
            newItem._lineThrough = true;
          }
        } else {
          // 不存在ip数据，相当于新增，那么不划线
          newItem._lineThrough = false;
        }
      } else {
        if (ipData) {
          newItem = { ...ipData[0], ...newItem, _lineThrough: true };
        } else {
          newItem = { ...newItem, _lineThrough: false };
        }
      }

      return newItem;
    });
  }

  vueIns = null;

  return { res, ipList };
};
