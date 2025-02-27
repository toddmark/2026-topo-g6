import formService from "@/api/form/formService.js";
import resourceService from "@/api/cmdb/resourceService";
import credentialService from "@/api/monitor/credentialService.js";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getArray } from "@/utils/index";

const getSelectedResourceIdList = (params = {}) => {
  const { vm } = params;
  const currentSelectedResourceIds = getArray(
    params.currentSelectedResourceIds
  );
  const originResourceIds = getArray(params.originResourceIds);

  const currentSelectedIdMap = currentSelectedResourceIds.reduce(
    (idMap, id) => {
      idMap.set(id, true);
      return idMap;
    },
    new Map()
  );

  const deletedOriginResourceIdMap = originResourceIds.reduce(
    (idMap, originId) => {
      if (!currentSelectedIdMap.has(originId)) {
        idMap.set(originId, true);
      }
      return idMap;
    },
    new Map()
  );

  vm.resourceDialog.selectedResourceIds = [...currentSelectedResourceIds];

  return configBackupRuleService
    .getResourceIdList()
    .then((res) => {
      if (res.status === 200) {
        if (res.data && res.data.length) {
          res.data = res.data.filter(
            (id) => !deletedOriginResourceIdMap.has(id)
          );

          vm.resourceDialog.selectedResourceIds = [
            ...vm.resourceDialog.selectedResourceIds,
            ...res.data,
          ];
        }
      } else {
        throw new Error(res.message);
      }
    })
    .catch((err) => {
      console.error(err);
      vm.resourceDialog.selectedResourceIds = null;
    });
};

const getResourceColumns = (params = {}) => {
  const { vm, formName } = params;

  if (formName == null || formName == "") {
    return Promise.reject("formName is empty");
  }

  return formService.get(formName).then((res) => {
    if (res.status == 200) {
      vm.resourceDialog.config = vm.__parseTableConfig(
        res.data.tableConfig,
        {}
      );
      vm.resourceDialog.config.selectMode = "multi";
      vm.resourceDialog.config.height = 600;
    } else {
      throw new Error("加载表单失败");
    }
  });
};

export const getColumnsInfo = (params = {}) => {
  const { vm, formName, originResourceIds, currentSelectedResourceIds } =
    params;
  const promiseList = [
    getSelectedResourceIdList({
      vm,
      originResourceIds,
      currentSelectedResourceIds,
    }),
    getResourceColumns({ vm, formName }),
  ];

  return Promise.all(promiseList);
};

const topoPeek = async (params = {}) => {
  const { resourceItems } = params;

  const originResourceList = await resourceService
    .topoPeek(resourceItems)
    .then((res) => {
      let originResourceList = [];
      if (res.status === 200) {
        originResourceList = getArray(res.data).map((item) => {
          const { id, label, ip, manufacturer, model } = item;
          return { id, label, ip, manufacturer, model };
        });
      } else {
        console.error(res.message);
      }

      return originResourceList;
    })
    .catch((err) => {
      console.error(err);
      return [];
    });

  return originResourceList;
};

export const getCredential = async (params = {}) => {
  const { resourceItems } = params;
  const resourceIdList = resourceItems.map((item) => item.resourceId);
  let resourceId2Protocol = null;

  return credentialService
    .listResources(resourceIdList)
    .then((res) => {
      if (res.status == 200) {
        const data = getArray(res.data);
        resourceId2Protocol = data.reduce((map, item) => {
          for (let protocol in item) {
            if (!map[item[protocol].resourceId]) {
              map[item[protocol].resourceId] = {};
            }
            map[item[protocol].resourceId][protocol] = true;
          }
          return map;
        }, {});
      } else {
        this.$errorTip("读取资源失败：" + res.message);
      }
      return resourceId2Protocol;
    })
    .catch((err) => {
      console.log(err);
      return resourceId2Protocol;
    });
};

export const topoPeekAndGetCredential = (params = {}) => {
  const promiseList = [topoPeek(params), getCredential(params)];

  return Promise.all(promiseList);
};
