export const queryIpScan = async () => {
  const result = { res: null, result: false, message: "查询IP扫描开关失败" };

  try {
    const res = await Promise.resolve({ status: 200, data: [] });
    if (res.status === 200) {
      result.result = true;
    } else {
      throw new Error(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message += `：${err}`;
    }
  }

  return result;
};

export const save = async () => {
  const result = { res: null, result: false, message: "保存失败" };

  try {
    const res = await Promise.resolve({ status: 200, data: [] });
    if (res.status === 200) {
      result.result = true;
    } else {
      throw new Error(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message += `：${err}`;
    }
  }

  return result;
};
