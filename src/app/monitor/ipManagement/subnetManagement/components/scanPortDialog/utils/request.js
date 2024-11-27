import ipManagementService from "@/api/monitor/ipManagementService.js";

export const manualScan = async (params = {}) => {
  const result = {
    res: null,
    result: false,
    data: "",
    message: "手动扫描失败",
  };

  try {
    const res = await ipManagementService.manualScan(params);

    if (res.status === 200) {
      result.result = true;
      result.data = res.data;
    } else {
      result.message = res.message;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message = `${err}`;
    }
  }

  return result;
};
