import configUpdateLogService from "@/api/operation/configUpdateLogService";
import configBackupRecordService from "@/api/operation/configBackupRecordService";
import resourceService from "@/api/cmdb/resourceService";
import { getObject, getArray, getNumber } from "@/utils/index";

const queryDetail = (id) => {
  return configBackupRecordService.queryRecord({ id }).then((res) => {
    let data = {};

    if (res.status === 200) {
      data = getObject(res.data);
    }

    return data;
  });
};

export const queryCompareDetail = (params = {}) => {
  const { recordId, compareRecordId } = params;

  const promiseList = [queryDetail(recordId), queryDetail(compareRecordId)];

  return Promise.all(promiseList);
};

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

const queryLogList = (params = {}) => {
  const { config, vm } = params;
  let result = {
    logList: [],
    total: 0,
  };

  return configUpdateLogService
    .queryLogList(config)
    .then((res) => {
      if (res.status === 200) {
        result.logList = getArray(res.data?.rows);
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

export const requestLogList = async (params = {}) => {
  const { config, vm } = params;
  let { total, logList } = await queryLogList({ config, vm });

  const originResourceList = await peekResource(logList);
  const originResourceMap = originResourceList.reduce((map, reso) => {
    map.set(reso.resourceId, reso);
    return map;
  }, new Map());

  logList = logList.map((item) => {
    const originResource = originResourceMap.get(item.resourceId);
    if (originResource) {
      const { label, manufacturer, model, ip } = originResource;
      item = { ...item, manufacturer, model, resourceLabel: label, ip };
    }

    return item;
  });

  return { logList, total };
};
