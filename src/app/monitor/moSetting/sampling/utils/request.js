import appAccoutService from "@/api/systemSetting/account/appAccount.js";

export const updateSampling = ({ data }) => {
  const { id, label, status, ip, installMode, description } = data;
  const reqData = { id, label, status, ip, installMode, description };

  return appAccoutService.update(reqData).then((res) => {
    if (res.status == 200) {
      return res;
    } else {
      throw new Error(res.message);
    }
  });
};

export const restartMember = async (args = {}) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await appAccoutService.restartMember(args);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const updateMember = async (args = {}) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await appAccoutService.updateMember(args);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
