import roleService from "@/api/systemSetting/role/roleService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryRoleList = async (config = {}) => {
  const result = { success: false, rows: [], total: 0, res: null, message: "" };

  try {
    const res = await roleService.queryRole(config);

    if (res.status == 200) {
      const resData = getObject(res.data);

      result.success = true;
      result.rows = getArray(resData.rows).filter(item => item.type !== 'ipRange');
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
