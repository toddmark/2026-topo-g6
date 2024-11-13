import { getCategoryTree } from "@/api/topology";
import { getArray } from "@/utils/index";

export const queryCategoryTree = async () => {
  const result = {
    success: false,
    res: null,
    treeData: [],
    message: "",
  };

  try {
    const res = await getCategoryTree();

    if (res.status === 200) {
      result.success = true;

      const data = getArray(res.data);

      result.treeData = data.filter(
        (node) => node.name !== "subnet" && node.name !== "default_topology"
      );
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
