import sfpService from "@/api/sfp/sfpService.js";
import { getObject, getArray, getNumber, copyObject } from "@/utils/index";
import { getThresholdKeys } from "../../../utils/config";

export const queryList = async (config) => {
  const result = { success: false, res: null, list: [], total: 0, message: "" };

  try {
    const res = await sfpService.queryStpComp(config);

    if (res.status === 200) {
      const resData = getObject(res.data);

      result.success = true;
      result.list = getArray(resData.rows);
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const resetRequest = async (args = {}) => {
  const form = copyObject(args.form);
  const list = copyObject(args.list).map((item) => {
    const thresholdKeys = getThresholdKeys();

    thresholdKeys.forEach((key) => {
      item[key] = form[key];
    });

    return item;
  });

  const result = { success: false, res: null, message: "" };

  try {
    const res = await sfpService.updateComp(list);

    if (res.status === 200) {
      result.success = true;
      result.data = getObject(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
