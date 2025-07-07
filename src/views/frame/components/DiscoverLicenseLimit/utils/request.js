import recordService from "@/api/discovery/recordService";

export const succeedLimit = async () => {
  const result = { success: false, res: null, data: false, message: "" };

  try {
    const res = await recordService.succeedLimit();

    if (res.status === 200) {
      result.success = true;
      result.data = Boolean(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};


export const ignoreSucceedLimit = async () => {
  const result = { success: false, res: null, data: false, message: "" };

  try {
    const res = await recordService.ignoreSucceedLimit();

    if (res.status === 200) {
      result.success = true;
      result.data = Boolean(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
