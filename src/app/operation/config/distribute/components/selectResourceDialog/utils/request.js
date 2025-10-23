import formService from "@/api/form/formService.js";
import credentialService from "@/api/monitor/credentialService.js";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getObject, getArray } from "@/utils/index";
import { getCredentialsSwitch } from "../../selectResource/utils/config";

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

// 获取资源凭据信息
export const fetchCredentials = async ({ resourceId }) => {
  const result = { success: false, res: null, credentials: null, message: "" };
  try {
    const res = await credentialService.getResourceCredential(resourceId);

    if (res.status === 200 && res.data) {
      result.success = true;
      result.credentials = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

// 获取配置下发中，配置的凭据信息
export const getChannel = async (args = {}) => {
  const { resourceId, ip, metaClass } = args;
  const result = { success: false, res: null, name: "", message: "" };

  try {
    const res = await credentialService.getChannel({ resourceId, ip, metaClass });
    const resData = getObject(res.data);
    const name = Object.keys(resData).find((name) => Boolean(resData[name]));

    if (res.status === 200) {
      result.success = true;
      result.name = name;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const querySelectedCredential = async (params = {}) => {
  const result = { success: false, selectedCredential: null, message: "" };
  const { resourceId, ip, metaClass } = params;

  try {
    // 获取凭据信息
    const credsResult = await fetchCredentials({ resourceId });

    if (credsResult.success) {
      // 获取配置下发中配置的凭据信息
      const channelResult = await getChannel({ resourceId, ip, metaClass });

      if (channelResult.success) {
        result.success = true;

        // 凭据信息中，存在配置下发中配置的凭据信息，设置为选中凭据
        if (channelResult.name) {
          result.selectedCredential = credsResult.credentials[channelResult.name];
        } else {
          // 如果没有配置，配置的凭据信息，设置为第一个凭据
          const credentialsSwitch = getCredentialsSwitch(credsResult.credentials);

          if (credentialsSwitch[0]) {
            result.selectedCredential = credsResult.credentials[credentialsSwitch[0]];
          }
        }
      } else {
        result.message = channelResult.message;
      }
    } else {
      result.message = credsResult.message;
    }
  } catch (err) {
    result.message = err;
  }

  return result;
};
