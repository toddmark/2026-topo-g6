import newDeviceDervice from "@/api/monitor/newDeviceDervice";

export const singleAddReq = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await newDeviceDervice.importNewDeviceToDB(data);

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

export const batchAddReq = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await newDeviceDervice.batchImportNewDeviceToDB(data);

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
