import newDeviceDervice from "@/api/monitor/newDeviceDervice";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryPage = async ({ config }) => {
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await newDeviceDervice.queryNewDeviceList(config);

    if (res.status === 200) {
      const data = getObject(res.data);

      result.success = true;
      result.page = getArray(data.rows);
      result.total = getNumber(data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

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
  const result = { success: false, res: null, failList: [], message: "" };

  try {
    const res = await newDeviceDervice.batchImportNewDeviceToDB(data);

    if (res.status === 200) {
      const resData = getArray(res.data);
      result.success = true;
      result.failList = resData;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
