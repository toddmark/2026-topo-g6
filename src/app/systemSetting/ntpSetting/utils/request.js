import ntpService from "@/api/systemSetting/ntp/ntpService.js";
import { getObject, getArray } from "@/utils/index";
import utils from "@/utils/utils";
const { uuid } = utils;

export const queryNtpClient = () => {
  const result = {
    data: {
      ntpServerAddr: "",
      ntpSyncInterval: 3600,
      dateTime: null,
    },
    res: null,
  };

  return ntpService
    .queryNtpClient()
    .then((res) => {
      const data = getObject(res.data, result.data);
      result.data = data;
      result.res = res;
      return result;
    })
    .catch((err) => {
      console.error(err);
      return result;
    });
};

export const saveNtpClient = (data) => {
  const result = {
    res: null,
    err: null,
  };

  return ntpService
    .saveNtpClient(data)
    .then((res) => {
      result.res = res;
      return result;
    })
    .catch((err) => {
      console.error(err);
      result.err = err;
      return result;
    });
};

export const syncNtp = (data) => {
  const result = {
    res: null,
    err: null,
  };

  return ntpService
    .syncNtp(data)
    .then((res) => {
      result.res = res;
      return result;
    })
    .catch((err) => {
      console.error(err);
      result.err = err;
      return result;
    });
};

export const queryNtpServers = async () => {
  const result = { success: false, list: [], res: null, message: "" };

  try {
    const res = await ntpService.queryNtpServers();

    if (res.status === 200) {
      result.success = true;
      result.list = getArray(res.data).map(item => {
        item._id = uuid();
        return item
      });
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
