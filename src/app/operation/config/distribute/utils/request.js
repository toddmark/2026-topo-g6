import configDistributeService from "@/api/operation/configDistributeService";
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
  // return Promise.resolve({
  //   resourceList: [
  //     {
  //       id: 213,
  //       ip: "213.32.32.1",
  //       beforeStartup: "192.168.200.42-2024-1",
  //       beforeRunning: "192.168.200.42-2024-1",
  //     },
  //   ],
  // });
};

export const queryListributeList = (params = {}) => {
  const { config, vm } = params;
  let result = {
    distributeList: [],
    total: 0,
  };

  return configDistributeService
    .distributeList(config)
    .then((res) => {
      if (res.status === 200) {
        result.distributeList = getArray(res.data?.rows);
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

export const requestDetail = (id) => {
  let result = {};

  return configDistributeService
    .distributeItem({ id })
    .then((res) => {
      if (res.status === 200) {
        result.data = getObject(res.data);
      }

      return result;
    })
    .catch((err) => {
      console.error(err);
      return result;
    });
};

export const requestDialogResourceList = async (params = {}) => {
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
