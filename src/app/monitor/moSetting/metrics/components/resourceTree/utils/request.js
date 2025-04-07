import metricsService from "@/api/monitor/metricsService";
import { getArray, getObject } from "@/utils/index";
import { filterTree } from "@/utils/tree";
import { isNotIgnore } from "./index";

export const getIndicatorTree = async (args = {}) => {
  const { ignore } = args;

  const result = { success: false, res: null, data: [], message: "" };

  try {
    const res = await metricsService.getIndicatorTree();

    if (res.status === 200) {
      const resource = getObject(res.data);

      result.success = true;
      result.data = filterTree({
        root: getArray(resource.children),
        condition: ({ node }) => {
          return (
            node.metaClass && isNotIgnore({ ignore, metaClass: node.metaClass })
          );
        },
      });
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
