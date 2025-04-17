import { splitString, getNumber } from "@/utils/index";
import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";

export const importGroups = async ({ list } = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
    total: list.length,
    successCount: 0,
    failedCount: 0,
  };

  list = list.map((row) => {
    const { description, roleLabelList, accountLabelList, name } = row;
    return {
      description,
      roleLabelList: splitString({ data: roleLabelList }).map((item) =>
        item.trim()
      ),
      accountLabelList: splitString({ data: accountLabelList }).map((item) =>
        item.trim()
      ),
      name,
    };
  });

  try {
    const res = await accountGroupService.importGroups(list);

    if (res.status === 200) {
      result.success = true;
      result.successCount = getNumber(res.data);
      result.failedCount = result.total - result.successCount;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
