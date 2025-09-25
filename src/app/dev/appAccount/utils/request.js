import accountService from "@/api/systemSetting/account/accountService";
import { getObject, getArray, getString, getNumber } from "@/utils/index";

export const queryPage = async (config, args = {}) => {
  const { vm } = args;
  const result = {
    success: false,
    res: null,
    list: [],
    total: 0,
    message: "",
  };

  const model = JSON.parse(JSON.stringify(config));

  model.type = ["2"];

  try {
    const res = await accountService.queryAccount(model);
    if (res.status == 200) {
      const resData = getObject(res.data);

      result.success = true;
      result.list = getArray(resData.rows);
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const delAppAccount = async (args = {}) => {
  const { ids } = args;
  const result = {
    success: false,
    res: null,
    data: null,
    message: "",
  };

  try {
    const res = await accountService.deleteAccount(ids);

    if (res.status == 200) {
      result.success = true;
      result.data = getObject(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const changeStatus = async (args = {}) => {
  const { id, status } = args;
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    const res = await accountService.accountStatus(id, status);

    if (res.status == 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const generateToken = async (args = {}) => {
  const { id } = args;
  const result = {
    success: false,
    res: null,
    token: "",
    message: "",
  };

  try {
    const res = await accountService.generateToken(id);

    if (res.status == 200) {
      result.success = true;
      result.token = getString(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const queryAccountById = async (args = {}) => {
  const { id } = args;
  const result = {
    success: false,
    res: null,
    data: null,
    message: "",
  };

  try {
    const res = await accountService.queryAccountById(id);

    if (res.status == 200) {
      result.success = true;
      result.data = getObject(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const getRolesByAccountId = async (args = {}) => {
  const { id } = args;
  const result = {
    success: false,
    res: null,
    data: null,
    message: "",
  };

  try {
    const res = await accountService.getRolesByAccountId(id);

    if (res.status == 200) {
      result.success = true;
      result.data = getArray(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const queryData = async (args = {}) => {
  const { id } = args;
  const result = {
    success: false,
    accountData: null,
    rolesList: null,
    message: "",
  };

  try {
    const promiseList = [];

    promiseList.push(queryAccountById({ id }));
    promiseList.push(getRolesByAccountId({ id }));

    const resList = await Promise.all(promiseList);

    if (!resList[0].success) {
      return resList[0];
    }

    if (!resList[1].success) {
      return resList[1];
    }

    result.success = true;
    result.accountData = getObject(resList[0].data);
    result.rolesList = getArray(resList[1].data);
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const save = async (args = {}) => {
  const { vm } = args;
  const { reqData } = args;
  const result = {
    success: false,
    res: null,
    data: null,
    message: "",
  };

  try {
    const method = vm.ifAddMode
      ? accountService.addAccount
      : accountService.editAccount;

    const res = await method(reqData);

    if (res.status == 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
