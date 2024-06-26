import appAccoutService from "@/api/systemSetting/account/appAccount.js";

export const updateSampling = ({ data }) => {
  const { id, label, status, ip, description } = data;
  const reqData = { id, label, status, ip, description };

  return appAccoutService.update(reqData).then((res) => {
    if (res.status == 200) {
      return res;
    } else {
      throw new Error(res.message);
    }
  });
};
