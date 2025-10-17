import credentialService from "@/api/monitor/credentialService.js";
import { getObject } from "@/utils/index";

export const fetchCredentials = async ({ resourceId }) => {
  let result = {
    credentials: null,
  };
  try {
    const credentialListRes = await credentialService.getResourceCredential(
      resourceId
    );

    if (credentialListRes.status === 200 && credentialListRes.data) {
      result.credentials = credentialListRes.data;
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const protocolToResources = async ({ resourceIds, protocol, id }) => {
  const result = {
    success: false,
    res: null,
    message: "",
    protocol,
  };

  try {
    await credentialService
      .protocolToResources({ protocol, id, resourceIds })
      .then((res) => {
        result.success = res.status === 200;
        result.res = res;
        result.message = res.message;
      });
  } catch (err) {
    result.message = err;
    console.error(err);
  }

  return result;
};

export const setResourceCredential = async ({ resourceId, credentials }) => {
  const allResult = {
    success: true,
    results: [],
  };

  try {
    const protocols = Object.keys(credentials);
    const promiseList = protocols.map((protocol) => {
      return protocolToResources({
        protocol,
        id: credentials[protocol].id,
        resourceIds: [resourceId],
      });
    });
    const results = await Promise.all(promiseList);

    results.forEach((result) => {
      allResult.success = allResult.success && result.success;
      allResult.results.push(result);
    });
  } catch (err) {
    console.error(err);
  }

  return allResult;
};

export const getSelectedProtocol = async (args = {}) => {
  const { resourceId, ip, metaClass, credentialOptions } = args;
  const data = { resourceId, ip, metaClass };
  const result = { success: false, res: null, data: "", message: "" };

  try {
    const res = await credentialService.getChannel(data);
    const resData = getObject(res.data);

    if (res.status === 200) {
      result.success = true;

      const protocolOpt = credentialOptions.find((opt) => resData[opt.value]);

      if (protocolOpt) {
        result.data = protocolOpt.value;
      }
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const saveSelectedProtocol = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await credentialService.selectChannel(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
