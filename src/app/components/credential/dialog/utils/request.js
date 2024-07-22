import credentialService from "@/api/monitor/credentialService.js";

export const fetchCredentials = async ({ resourceId }) => {
  let result = {
    credentials: null,
  };

  try {
    const credentialListRes = await credentialService.getResourceCredential(
      resourceId
    );

    if (credentialListRes.status === 200 && credentialListRes.data == null) {
      result.credentials = credentialListRes.data;
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const setResourceCredential = async ({ resourceId, credentials }) => {
  const result = {
    success: false,
    res: null,
  };

  try {
    await credentialService
      .setResourceCredential(resourceId, credentials)
      .then((res) => {
        result.success = res.status === 200;
        result.res = res;
      });
  } catch (err) {
    console.error(err);
  }

  return result;
};
