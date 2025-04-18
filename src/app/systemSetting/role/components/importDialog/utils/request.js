import roleService from "@/api/systemSetting/role/roleService";
import { splitString, getNumber } from "@/utils/index";

export const importRoles = async ({ list } = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
    total: list.length,
    successCount: 0,
    failedCount: 0,
  };

  list = list.map((row) => {
    const { label, description, name } = row;
    return {
      label,
      description,
      name,
    };
  });

  try {
    const res = await roleService.importRoles(list);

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
