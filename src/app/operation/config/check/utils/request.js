import configBackupResourceService from "@/api/operation/configBackupResourceService";
import resourceService from "@/api/cmdb/resourceService";
import { getObject, getArray, getNumber } from "@/utils/index";

const peekResource = (resourceItems) => {
  let originResourceList = [];
  return resourceService
    .topoPeek(resourceItems)
    .then((res) => {
      if (res.status === 200) {
        originResourceList = getArray(res.data).map((item) => {
          const { id: resourceId, label, ip, manufacturer, model } = item;
          return { resourceId, label, ip, manufacturer, model };
        });
      }

      return originResourceList;
    })
    .catch((err) => {
      console.error(err);
      return originResourceList;
    });
};

const queryResourceList = (params = {}) => {
  const { config, vm } = params;
  let result = {
    resourceList: [],
    total: 0,
  };

  return configBackupResourceService
    .queryResourceList(config)
    .then((res) => {
      if (res.status === 200) {
        result.resourceList = getArray(res.data?.rows);
        result.total = getNumber(res.data?.total);
      } else {
        vm.$errorTip(res.message);
      }

      return result;
    })
    .catch((err) => {
      console.error(err);
      return result;
    });
};

const getMonitor = () => {
  let data = {
    id: null,
    methodId: null,
    monitorState: false,
    paramsMap: {},
  };

  return configBackupResourceService
    .getMonitor()
    .then(async (res) => {
      if (res.status === 200) {
        data = getObject(res.data);
        data.paramsMap = getObject(data.paramsMap);
      }

      return data;
      // const data = getObject(res.data);
      // let params = [];

      // if (res.status === 200) {
      //   const paramsMap = getObject(data.paramsMap);
      //   const resourceItems = Object.keys(paramsMap).map((resourceId) => ({
      //     resourceId,
      //   }));
      //   const originResourceList = await peekResource(resourceItems);
      //   params = originResourceList.map((item) => {
      //     item.compareType = paramsMap[item.resourceId];
      //     return item;
      //   });
      // }

      // data.params = params;

      // return data;
    })
    .catch((err) => {
      console.error(err);
      return data;
    });
};

export const requestResourceList = async (params = {}) => {
  const { config, vm } = params;
  let { total, resourceList } = await queryResourceList({ config, vm });

  const originResourceList = await peekResource(resourceList);
  const originResourceMap = originResourceList.reduce((map, reso) => {
    map.set(reso.resourceId, reso);
    return map;
  }, new Map());

  resourceList = resourceList.map((item) => {
    const originResource = originResourceMap.get(item.resourceId);
    if (originResource) {
      const { label, manufacturer, model } = originResource;
      item = { ...item, manufacturer, model, resourceLabel: label };
    }

    return item;
  });

  return { resourceList, total };
};

export const requestMonitorResourceList = async (argsObj = {}) => {
  const { config, vm } = argsObj;
  const promiseList = [requestResourceList({ config, vm }), getMonitor()];
  let [{ resourceList }, { paramsMap, monitorState, id, methodId }] =
    await Promise.all(promiseList);

  const params = resourceList.map((item) => {
    const param = paramsMap[item.resourceId];

    if (param) {
      const { compareType } = param;
      item.compareWithBaseline = compareType === "baseline";
      item.compareWithLast = compareType === "last";
    } else {
      item.compareWithBaseline = false;
      item.compareWithLast = false;
    }

    return item;
  });

  return { params, monitorState, id, methodId };
};
