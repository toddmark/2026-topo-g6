import resourceService from "@/api/cmdb/resourceService";
import { getArray } from "@/utils/index";

export const importIpUse = async ({ data, metaClass }) => {
  const ipList = getArray(data).map((item) => {
    const { bizBusiness, bizDepartment, bizUser, ip, label } = item;
    return { bizBusiness, bizDepartment, bizUser, ip, label };
  });

  const res = await resourceService.importIpUse({ data: ipList, metaClass });

  return res;
};
