import ntpService from "@/api/systemSetting/ntp/ntpService.js";
import { getObject } from "@/utils/index";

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
