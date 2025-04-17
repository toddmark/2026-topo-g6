import personService from "@/api/systemSetting/person/personService";
import {getObject, getArray} from "@/utils/index";

export const getPersonsMap = async () => {
  const result = {
    success: false,
    res: null,
    personsMap: new Map(),
    message: "",
  };
  const config = {filters: [], pageNum: 1, pageSize: 9999};

  try {
    const res = await personService.queryPersonList(config);
    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      result.personsMap = rows.reduce((map, item) => {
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

export const exportPersons = async ({config} = {}) => {
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    await personService.exportPersons(config);

    result.success = true;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
