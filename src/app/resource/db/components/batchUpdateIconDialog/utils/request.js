import resourceService from "@/api/cmdb/resourceService";

export const updateIcon = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await resourceService.updateColumn(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
