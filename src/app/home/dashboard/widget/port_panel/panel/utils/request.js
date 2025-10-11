import credentialService from "@/api/monitor/credentialService.js";
import widgetService from "@/api/home/widget/widgetService.js";
import resourceService from "@/api/cmdb/resourceService.js";
import { getObject } from "@/utils/index.js";

/**
 * @description: 获取凭据信息
 * @param {Object} args - 请求参数
 * @param {Number} args.resourceId - 资源ID
 * @returns {Promise<Object>} - 请求结果
 **/
export const fetchCredentials = async ({ resourceId }) => {
  const result = {
    success: false,
    res: null,
    credentials: {},
    onlySnmp: false, // 是否只有snmp协议
    credentialsCount: 0, // 凭据数量
    credentialOptions: [], // 凭据选项
    message: "",
  };

  try {
    const res = await credentialService.getResourceCredential(resourceId);

    if (res.status === 200) {
      result.success = true;

      const resData = getObject(res.data);
      // 只要查询ssh、snmp协议的凭据
      const targetProtocols = ["ssh", "telnet", "snmp"];

      targetProtocols.forEach((protocol) => {
        if (resData[protocol]) {
          result.credentials[protocol] = resData[protocol];
          result.credentialOptions.push({
            label: protocol,
            value: protocol,
            credential: resData[protocol],
          });
        }
      });

      result.credentialsCount = Object.keys(result.credentials).length;
      // 判断是否只有snmp协议
      if (result.credentialsCount === 1 && result.credentials.snmp) {
        result.onlySnmp = true;
      }
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

export const securityConfig = async (params) => {
  const result = {
    success: false,
    data: null,
    res: null,
    message: "",
  };

  try {
    const res = await resourceService.securityConfig(params);

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

export const getCredential = async ({ name }) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await credentialService.get(name);

    if (res.status === 200) {
      result.success = true;

      if (res.data) {
        result.data = getObject(res.data);
      }
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const refreshAll = async (args = {}) => {
  const { resourceId } = args;
  const result = {
    success: false,
    data: null,
    res: null,
    message: "",
  };

  try {
    const res = await widgetService.refreshAll(resourceId);

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
