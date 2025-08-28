import {getNumber} from "@/utils/index";
import orgService from "@/api/systemSetting/org/orgService";

export const importDepartments = async ({list} = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
    total: list.length,
    successCount: 0,
    failedCount: 0,
  };

  list = list.map((row) => {
    const {parents, name, category, description, userName} = row;
    return {
      parents, name, category, description,userName,
    };
  });

  try {
    const res = await orgService.importDepartment(list);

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
