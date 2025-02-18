import formService from "@/api/form/formService.js";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getArray } from "@/utils/index";

export const getSelectedResourceIdList = () => {
  const result = {
    selectedResourceIdList: [],
  };

  return configBackupRuleService
    .getResourceIdList()
    .then((res) => {
      if (res.status === 200) {
        result.selectedResourceIdList = getArray(res.data);
      } else {
        throw new Error(res.message);
      }

      return result;
    })
    .catch((err) => {
      console.error(err);
      return result;
    });
};

export const getResourceColumns = async (params = {}) => {
  const { vm, formName } = params;

  const result = { success: false, config: null, message: "" };

  if (formName == null || formName == "") {
    result.message = "formName is empty";
    return result;
  }

  try {
    const res = await formService.get(formName);

    if (res.status == 200) {
      result.config = vm.__parseTableConfig(res.data.tableConfig, {});
      result.config.selectMode = "multi";
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
