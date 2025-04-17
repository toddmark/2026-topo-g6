import roleService from "@/api/systemSetting/role/roleService";
import { getObject, getArray } from "@/utils/index";

export const getRolesMap = async () => {
  const result = {
    success: false,
    res: null,
    rolesMap: new Map(),
    message: "",
  };
  const config = { filters: [], pageNum: 1, pageSize: 9999 };

  try {
    const res = await roleService.queryRole(config);
    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      result.rolesMap = rows.reduce((map, item) => {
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

export const exportRoles = async ({ config } = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    await roleService.exportRoles(config);

    result.success = true;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
