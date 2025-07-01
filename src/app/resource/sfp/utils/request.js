import sfpService from "@/api/sfp/sfpService.js";
import { getArray, getObject, getNumber } from "@/utils/index";
import { getThresholdKeys } from "./config";

export const queryList = async (config) => {
  const result = { success: false, list: [], total: 0, res: null, message: "" };

  try {
    const res = await sfpService.page(config);

    if (res.status === 200) {
      result.success = true;
      result.list = getArray(res.data.rows);
      result.total = getNumber(res.data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const del = async (args = {}) => {
  const { ids } = args;
  const result = { success: false, data: {}, res: null, message: "" };

  try {
    const res = await sfpService.deleteSfp(ids);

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

export const getData = async ({ id }) => {
  const result = { success: false, res: null, form: null, properties: [] };

  try {
    const res = await sfpService.getSfp(id);

    if (res.status === 200) {
      let resData = res.data;

      if (resData) {
        const thresholdKeys = getThresholdKeys();

        resData = Object.keys(resData).reduce((data, key) => {
          data[key] = resData[key];

          if (thresholdKeys.includes(key)) {
            if (resData[key] == null) {
              data[key] = undefined;
            }
          }

          return data;
        }, {});
      }

      result.form = resData;
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};

export const save = async ({ data }) => {
  const thresholdKeys = getThresholdKeys();
  data = Object.keys(data).reduce((newData, key) => {
    newData[key] = data[key];

    if (thresholdKeys.includes(key)) {
      if (data[key] == null) {
        newData[key] = null;
      }
    }

    return newData;
  }, {});

  const result = { success: false, res: null, message: "" };

  const requestMethod =
    data.id == null ? sfpService.addSfp : sfpService.updateSfp;

  try {
    const res = await requestMethod(data);

    result.success = res.status === 200;
    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};
