import credentialService from "@/api/monitor/credentialService";
import accountService from "@/api/systemSetting/account/accountService";
import { getObject, getArray } from "@/utils/index";

export const importExcel = async ({ file }) => {
  const result = { result: false, res: null, message: "" };

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await credentialService.importExcel(formData);

    if (res.status === 200) {
      result.result = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = `导入失败：${err}`;
  }

  return result;
};

// 通过ID查询账户
const getRolesByAccountId = async (args = {}) => {
  const { id } = args;
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await accountService.getRolesByAccountId(id);

    if (res.status === 200) {
      result.success = true;
      result.data = getArray(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};

// 通过名称查询账户
const queryAccountByName = async (args = {}) => {
  const { name, vm } = args;
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const model = {
      pageNum: 1,
      pageSize: 10000,
      filters: [],
      order: "",
      sort: { column: "updatedTime", order: "desc" },
    };

    model.filters = vm.__andFilter(model.filters, {
      column: "name",
      comparison: "EQ",
      params: name,
    });

    const res = await accountService.queryAccount(model);

    if (res.status === 200) {
      const rows = getArray(res.data.rows);

      result.success = true;
      result.data = rows[0];
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};

// 通过名称查询账户角色
const getRolesByAccountName = async (args = {}) => {
  let result = { success: false, res: null, data: null, message: "" };
  const getAccountResult = await queryAccountByName(args);

  if (getAccountResult.success && getAccountResult.data) {
    result = await getRolesByAccountId({ id: getAccountResult.data.id });
  } else {
    result.message = getAccountResult.message;
  }

  return result;
};

export const getData = async ({ name, vm }) => {
  const result = { res: null, form: {}, properties: [], credRoles: [] };

  try {
    const res = await credentialService.get(name);
    result.res = res;

    if (res.status === 200) {
      result.form = getObject(res.data);

      // 如果当前用户是管理员，需要查询该访问凭据的创建者角色
      if (vm.$ifLikeAdministrator()) {
        const getRolesResult = await getRolesByAccountName({
          name: result.form.createdBy,
          vm,
        });
        result.credRoles = getArray(getRolesResult.data).map((item) => item.name);
      }

      const sto = vm.__getMetaClass(result.form.resourceClass);
      result.properties.splice(0, result.properties.length);
      for (var key in sto.properties) {
        result.properties.push({
          label: sto.properties[key].label,
          value: sto.properties[key].name,
        });
      }
    } else {
      vm.$errorTip(res.message);
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const save = async ({ data, name }) => {
  const result = { result: false, res: null, message: "" };

  const requestMethod =
    data.id == null
      ? credentialService.create
      : credentialService.update.bind(credentialService, name);

  try {
    const res = await requestMethod(data);

    result.result = res.status === 200;
    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};
