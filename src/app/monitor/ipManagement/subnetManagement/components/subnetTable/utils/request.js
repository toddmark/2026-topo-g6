import ipManagementService from "@/api/monitor/ipManagementService.js";
import resourceService from "@/api/cmdb/resourceService.js";
import { getArray, getObject, getNumber } from "@/utils/index";

export const queryList = async (config, params = {}) => {
  const { subnetResourceMap = new Map() } = params;
  const result = { list: [], total: 0, res: null };

  try {
    const res = await ipManagementService.getSubnetList(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      const total = getNumber(data.total);
      result.list = rows.map((row) => {
        const ifResourceInMap =
          row.resourceId != null && subnetResourceMap.has(row.resourceId);

        if (ifResourceInMap) {
          const subnetResource = subnetResourceMap.get(row.resourceId);
          row._resourceClass = subnetResource.metaClass;
          row._resourceLabel = subnetResource.label;
        }

        return row;
      });
      result.total = total;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const deleteSubnets = async ({ ids }) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await resourceService.deletes(ids);

    if (res.status === 200) {
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.log(err);
    result.message = err;
  }

  return result;
};
