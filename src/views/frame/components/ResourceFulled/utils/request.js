import resourceService from "@/api/cmdb/resourceService";

export const queryResourceLicenseLimit = async () => {
  const result = { success: false, res: null, data: false, message: "" };

  try {
    const res = await resourceService.resourceLicenseLimit();

    if (res.status === 200) {
      result.success = true;
      result.data = Boolean(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
