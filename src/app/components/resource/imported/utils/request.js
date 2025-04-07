import resourceService from "@/api/cmdb/resourceService.js";

export const getByName = async (args = {}) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await resourceService.getByName(args);

    if (res.status === 200) {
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

export const getResourceById = async (id) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await resourceService.getResourceById(id);

    if (res.status === 200) {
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
