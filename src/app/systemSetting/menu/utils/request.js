import roleService from "@/api/systemSetting/role/roleService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryAllRolesId = async (args = {}) => {
  const { vm } = args;
  const config = {
    filters: [],
    pageNum: 1,
    pageSize: 9999,
    sort: { column: "updatedTime", order: "desc" },
  };

  const filters = [
    vm.__newFilter({
      column: "flag",
      comparison: "EQ",
      params: "1",
    }),
  ];

  config.filters = vm.__andFilters(config.filters, filters);

  const result = {
    success: false,
    idList: [],
    total: 0,
    res: null,
    message: "",
  };

  try {
    const res = await roleService.queryRole(config);

    if (res.status == 200) {
      const resData = getObject(res.data);

      result.success = true;
      result.idList = getArray(resData.rows).map((item) => item.id);
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
