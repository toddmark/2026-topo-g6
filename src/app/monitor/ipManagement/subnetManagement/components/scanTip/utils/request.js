import ipManagementService from "@/api/monitor/ipManagementService.js";

export const manualScan = async (params = {}) => {
  const { id, scanning } = params;
  const result = { res: null, result: false, message: "手动扫描失败" };

  try {
    const res = await ipManagementService.updateScanStatus({ id, scanning });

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
