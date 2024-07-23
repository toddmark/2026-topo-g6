import configBackupResourceService from "@/api/operation/configBackupResourceService";
import configBackupRecordService from "@/api/operation/configBackupRecordService";
import { getArray } from "@/utils/index";

const queryResourceList = (params = {}) => {
  const { vm } = params;
  let result = {
    backupResourceList: [],
  };

  const model = {
    pageNum: 1,
    pageSize: 10000,
    filters: [],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
  };
  const filters = [
    vm.__newFilter({ column: "delFlag", comparison: "EQ", params: false }),
  ];
  model.filters = vm.__andFilters(model.filters, filters);

  return configBackupResourceService
    .queryResourceList(model)
    .then((res) => {
      if (res.status === 200) {
        result.backupResourceList = getArray(res.data.rows);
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

const queryRecordList = ({ id, vm }) => {
  const config = {
    pageNum: 1,
    pageSize: 10000,
    filters: [],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
  };

  config.filters = [
    vm.__newFilter({
      column: "backupResourceId",
      comparison: "EQ",
      params: id,
    }),
  ];

  let result = {
    recordList: [],
  };

  return configBackupRecordService
    .queryRecordList(config)
    .then((res) => {
      if (res.status === 200) {
        result.recordList = getArray(res.data.rows);
      } else {
        vm.$errorTip(res.message);
      }

      return result;
    })
    .catch(() => {
      return result;
    });
};

export const queryBackupConfigList = async (params = {}) => {
  const { id, vm } = params;
  const { backupResourceList } = await queryResourceList({ vm });
  const backupResource = backupResourceList.find(
    (item) => item.resourceId === id
  );
  const result = { backupConfigList: [] };
  console.log(backupResourceList, id);

  if (backupResource) {
    const { recordList } = await queryRecordList({ id: backupResource.id, vm });
    result.backupConfigList = recordList;
  }

  return result;
};
