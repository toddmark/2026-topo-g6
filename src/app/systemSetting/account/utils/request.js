import accountService from "@/api/systemSetting/account/accountService";
import { getObject, getArray } from "@/utils/index";

export const getAccountsMap = async () => {
  const result = {
    success: false,
    res: null,
    accountsMap: new Map(),
    message: "",
  };
  const config = { filters: [], pageNum: 1, pageSize: 9999 };

  try {
    const res = await accountService.queryAccount(config);
    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      result.accountsMap = rows.reduce((map, item) => {
        map.set(item.name, item);
        return map;
      }, new Map());

      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const exportAccounts = async ({ config } = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    await accountService.exportAccounts(config);

    result.success = true;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
