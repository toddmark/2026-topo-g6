import formService from "@/api/form/formService.js";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getArray } from "@/utils/index";

const getSelectedResourceIdList = (params = {}) => {
  let selectedResourceIdList = [];

  return configBackupRuleService
    .getResourceIdList()
    .then((res) => {
      if (res.status === 200) {
        selectedResourceIdList = getArray(res.data);
      } else {
        throw new Error(res.message);
      }

      return selectedResourceIdList;
    })
    .catch((err) => {
      console.error(err);
      return selectedResourceIdList;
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
    } else {
      throw new Error("加载表单失败");
    }
  });
};

export const getColumnsInfo = (params = {}) => {
  const { vm, formName } = params;

  return getResourceColumns({ vm, formName });
};
