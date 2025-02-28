import { getObject, getArray } from "@/utils/index";
import formDataService from "@/api/form/formDataService.js";

export const querySubnets = async () => {
  const result = { success: false, res: null, list: [], message: "" };
  const model = {
    pageNum: 1,
    pageSize: 999999,
    filters: [],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
  };

  try {
    const res = await formDataService.page("config_subnet", model, "Subnet");

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      result.success = true;
      result.list = rows;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
