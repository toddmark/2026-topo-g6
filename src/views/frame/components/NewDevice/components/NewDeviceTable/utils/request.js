import recordService from "@/api/discovery/recordService";

export const addResource = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await recordService.importBySyncMessageStatus(data);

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
