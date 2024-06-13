import configBackupRecordService from "@/api/operation/configBackupRecordService";
import { getObject } from "@/utils/index";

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
