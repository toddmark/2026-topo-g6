import ipManagementService from "@/api/monitor/ipManagementService.js";

let timeout = null;

const initTimeout = ({ timeout = 10000 } = {}) => {
  return new Promise((resolve) => {
    timeout = setTimeout(resolve, timeout, { status: 200 });
  });
};

const resetTimeout = () => {
  clearTimeout(timeout);
  timeout = null;
};

export const manualScan = async (params = {}) => {
  const result = { res: null, result: false, message: "手动扫描失败" };

  try {
    const res = await Promise.race([
      initTimeout(),
      ipManagementService.manualScan(params),
    ]);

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

  resetTimeout();

  return result;
};
