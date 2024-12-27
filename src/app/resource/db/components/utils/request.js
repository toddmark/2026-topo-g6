import formDataService from "@/api/form/formDataService.js";
import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";

export const queryLinks = async (args = {}) => {
  const result = { success: false, res: null, data: [], message: "" };
  const { resourceIds, vm } = args;
  const model = { metaClass: "Link", pageSize: 10000 };
  const resourceFilter = [];

  resourceIds.forEach((resourceId) => {
    resourceFilter.push(
      vm.__newFilter({
        column: "fromId",
        comparison: "EQ",
        params: resourceId,
        condition: "OR",
      }),
      vm.__newFilter({
        column: "toId",
        comparison: "EQ",
        params: resourceId,
        condition: "OR",
      })
    );
  });

  model.filters = { condition: "AND", filters: resourceFilter };

  try {
    const res = await formDataService.page(
      "config_physical_link",
      model,
      "PhysicalLink"
    );

    if (res.status == 200) {
      result.data = getArray(res.data?.rows);
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const deleteResource = async (args = {}) => {
  const result = { success: false, res: null, message: "" };
  const { resourceId } = args;

  try {
    const res = await resourceService.deletes(resourceId);

    if (res.status == 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const createResource = async (args = {}) => {
  const result = { success: false, res: null, data: null, message: "" };
  const { resource } = args;

  try {
    const res = await resourceService.create(resource);

    if (res.status == 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
