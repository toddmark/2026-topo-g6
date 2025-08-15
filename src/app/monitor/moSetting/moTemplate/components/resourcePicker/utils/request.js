import resourceService from "@/api/cmdb/resourceService.js";
import { getObject } from "@/utils/index";

export const count = async (args = {}) => {
  const { vm } = args;
  const template = getObject(args.template);
  const { id, resourceClass, isDefault } = template;
  const result = { success: false, hits: 0, other: 0, res: null, message: "" };

  try {
    const model = {
      filters: [
        vm.__newFilter({
          column: "metaClass",
          comparison: "IN",
          params: resourceClass,
        }),
      ],
    };

    const property = "monitorTemplate";
    const res = await resourceService.group(model, property);

    if (res.status == 200) {
      const resData = getObject(res.data);
      let hits = 0;
      let other = 0;

      if (Object.keys(resData).length > 0) {
        for (let k of Object.keys(resData)) {
          let c = resData[k];
          if (k == "") {
            if (isDefault) {
              hits = hits + c;
            } else {
              other = other + c;
            }
          } else {
            if (k == id + "") {
              hits = hits + c;
            } else {
              other = other + c;
            }
          }
        }
      }

      result.success = true;
      result.hits = hits;
      result.other = other;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
