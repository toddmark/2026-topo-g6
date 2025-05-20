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

const update = async (args = {}) => {
  const result = { success: false, res: null, message: "" };
  const { data } = args;

  try {
    const res = await appAccoutService.update(data);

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

export const restartRequest = async (args = {}) => {
  let result = { success: false, res: null, message: "" };
  const { data } = args;

  // 如果当前开了，先停
  if (data.status === "1") {
    const { ...stopData } = data;
    stopData.status = "0";

    // 停用
    const stopResult = await update({ data: stopData });

    if (!stopResult.success) {
      result.success = false;
      result.res = stopResult.res;
      result.message = stopResult.message;

      return result; // 直接返回错误信息，不再继续执行后续操作
    }
  }

  const { ...startData } = data;
  startData.status = "1";
  // 开启
  result = await update({ data: startData });

  return result;
};
