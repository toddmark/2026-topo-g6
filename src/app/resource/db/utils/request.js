import resourceService from "@/api/cmdb/resourceService";
import { getObject } from "@/utils/index";
import meta from "@/utils/meta.js";

export const getByIp = async ({ list, metaClass }) => {
  const reqData = list.reduce((reqData, item) => {
    const { ip } = item;

    if (ip && !reqData.includes(ip)) {
      reqData.push(ip);
    }

    return reqData;
  }, []);

  const res = await resourceService.getByMainIp({ data: reqData, metaClass });

  let notTargetMetaIpList = [];
  const ipMap = getObject(res.data);

  const ipList = list.map((item) => {
    let newItem = { ...item, _lineThrough: true };

    const isItemClassEqualMetaClass = meta.is(item.metaClass, metaClass);

    // 如果item的metaClass不等于metaClass，则划线
    if (!isItemClassEqualMetaClass) {
      notTargetMetaIpList.push({ ...item });
      newItem._lineThrough = true;
      return newItem;
    }

    const ipData = ipMap[item.ip];
    const ifTargetMeta = ["database", "middleware", "ipDevice"].some(
      (resourceClass) => meta.is(metaClass, resourceClass)
    );

    if (ipData) {
      // 数据库、中间件、IP设备
      if (ifTargetMeta) {
        // 数据库、中间件
        const ifDatabaseOrMiddleware = ["database", "middleware"].some(
          (resourceClass) => meta.is(metaClass, resourceClass)
        );

        if (ifDatabaseOrMiddleware) {
          // 数据库、中间件根据servicePort去匹配
          const targetData = ipData.find(
            (subItem) => subItem.servicePort === item.servicePort
          );

          newItem._lineThrough = Boolean(targetData);
        } else {
          // IP存在则划线
          newItem._lineThrough = true;
        }
      } else {
        newItem = { ...ipData[0], ...newItem, _lineThrough: true };
      }
    } else {
      // 不存在ip数据，相当于新增，那么不划线
      newItem._lineThrough = false;
    }

    return newItem;
  });

  return { res, ipList, notTargetMetaIpList };
};
