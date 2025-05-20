import { getCategoryTree } from "@/api/topology";
import { getArray } from "@/utils/index";
import { postOrderTraversal } from "@/utils/tree";

export const queryCategoryTree = async () => {
  const result = {
    success: false,
    res: null,
    treeData: [],
    id2Label: new Map(),
    message: "",
  };

  try {
    const res = await getCategoryTree();

    if (res.status === 200) {
      result.success = true;

      const data = getArray(res.data);

      postOrderTraversal({
        root: data,
        cb: ({ node }) => {
          const { id, isLeaf, label } = node;

          node.disabled = !isLeaf;

          result.id2Label.set(`${id}-${isLeaf}`, label);
        },
      });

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
