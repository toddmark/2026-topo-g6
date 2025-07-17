import accountService from "@/api/systemSetting/account/accountService";
import { splitString, getNumber } from "@/utils/index";

export const importAccounts = async ({ list } = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
    total: list.length,
    successCount: 0,
    failedCount: 0,
  };

  list = list.map((row) => {
    const { mobile, description, roleLabelList, name, email,bindIpAddress } = row;
    return {
      mobile,
      description,
      roleLabelList: splitString({ data: roleLabelList }).map((item) =>
        item.trim()
      ),
      name,
      email,
      bindIpAddress,
    };
  });

  try {
    const res = await accountService.importAccounts(list);

    if (res.status === 200) {
      result.success = true;
      result.successCount = getNumber(res.data.success);
      result.failedCount = result.total - result.successCount;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
