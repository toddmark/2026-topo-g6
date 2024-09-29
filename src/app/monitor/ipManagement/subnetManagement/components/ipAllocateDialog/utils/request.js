import ipManagementService from "@/api/monitor/ipManagementService.js";

export const allocate = async (list) => {
  const result = { res: null, result: false, message: "IP分配失败" };

  try {
    const data = list.map((item) => {
      let { bizBusiness, bizDepartment, bizUser, ip } = item;
      return { bizBusiness, bizDepartment, bizUser, ip };
    });

    const res = await ipManagementService.importIpUse(data);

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
