import resourceService from "@/api/cmdb/resourceService";
import { getArray } from "@/utils/index";

export const batchUpdate = async ({ data, metaClass }) => {
  data = getArray(data);
  const ipList = data.reduce((ipList, item) => {
    if (!item._lineThrough) {
      const {
        metaClass,
        label,
        releaseVersion,
        ip,
        servicePort,
        serviceName,
        instanceName,
        bizBusiness,
        hostId,
      } = item;
      const newItem = {
        metaClass,
        label,
        releaseVersion,
        ip,
        servicePort,
        serviceName,
        instanceName,
        bizBusiness,
        hostId,
      };
      ipList.push(newItem);
    }

    return ipList;
  }, []);

  const res = await resourceService.importExcel({ data: ipList, metaClass });

  return res;
};
