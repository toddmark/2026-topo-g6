import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getObject, getArray, splitString, getString } from "@/utils/index";

const queryOriginResourceList = (row) => {
  const { id } = row;

  return configBackupRuleService.queryRule({ id }).then((res) => {
    let params = [];

    if (res.status === 200) {
      const data = getObject(res.data);
      params = getArray(data.params).map((item) => {
        return { ...item };
      });
    }

    return params;
  });
};

export const getLastTask = (row) => {
  const { id } = row;

  return configBackupRuleService.getLastTask({ id }).then((res) => {
    let params = [];

    if (res.status === 200) {
      const data = getObject(res.data);
      const dataParams = getArray(data.params);
      const recordList = getArray(data.recordList);
      const resourceIdMap = recordList.reduce((idMap, record) => {
        idMap.set(record.resourceId, record);
        return idMap;
      }, new Map());

      params = dataParams.map((item) => {
        if (resourceIdMap.has(item.resourceId)) {
          const record = resourceIdMap.get(item.resourceId);
          const { channel: channelSuccess } = record;
          const content = getString(record.content);
          let configSuccess = true;

          if (content) {
            const pattern = /spawn id exp\d+ not open/; // 定义正则表达式
            const exists = pattern.test(content); // 检查是否匹配

            if (exists) {
              configSuccess = false;
            }
          } else {
            configSuccess = false;
          }

          return {
            ...item,
            channelSuccess: Boolean(channelSuccess),
            configSuccess,
            content,
            _ifHasResult: true,
          };
        } else {
          return { ...item };
        }
      });
    }

    return params;
  });
};

export const queryExecResourceList = (row) => {
  const { status } = row;
  const ifIdle = status !== "1"; // 处于空闲状态

  if (ifIdle) {
    return queryOriginResourceList(row);
  } else {
    return getLastTask(row);
  }
};
