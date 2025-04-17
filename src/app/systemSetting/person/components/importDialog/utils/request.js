import {getNumber} from "@/utils/index";
import personService from "@/api/systemSetting/person/personService";

export const importPersons = async ({list} = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
    total: list.length,
    successCount: 0,
    failedCount: 0,
  };

  list = list.map((row) => {
    const {name, gender, account, department, residence, address, idCard} = row;
    return {
      name, gender, account, department, residence, address, idCard,
    };
  });

  try {
    const res = await personService.importPersons(list);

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
