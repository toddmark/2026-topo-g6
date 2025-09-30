import metaService from "@/api/cmdb/metaService";
import { getObject } from "@/utils/index";

export const getMeta = async (args = {}) => {
  const { name } = args;
  const result = { success: false, data: null, message: "", res: null };

  try {
    const res = await metaService.get("resource", name);

    if (res.status === 200) {
      result.success = true;
      result.data = getObject(res.data);
      result.data.properties = getObject(res.data.properties);
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
