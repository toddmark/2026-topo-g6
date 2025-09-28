import ntpService from "@/api/systemSetting/ntp/ntpService.js";
import accountService from "@/api/systemSetting/account/accountService";
import { getObject, getNumber } from "@/utils/index";

export const getLockDuration = async () => {
  const result = {
    res: null,
    data: {
      lockDuration: 0,
    },
  };

  try {
    const res = await accountService.getAccountInfo();

    if (res.status === 200) {
      const data = getObject(res.data);
      const lockDuration = getNumber(data.lockDuration);

      result.data.lockDuration = lockDuration;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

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
