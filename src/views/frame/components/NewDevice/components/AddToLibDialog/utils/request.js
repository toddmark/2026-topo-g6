import newDeviceDervice from "@/api/monitor/newDeviceDervice.js";
import { getCategoryTree } from "@/api/topology";
import { getArray } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree";
import { composeValue } from "./index";

export const queryCategoryTree = async () => {
  const result = { success: false, tree: [], res: null, message: "" };

  try {
    const res = await getCategoryTree();

    if (res.status === 200) {
      result.success = true;

      const tree = getArray(res.data);

      levelOrderTraversal({
        root: tree,
        cb: ({ node }) => {
          const children = getArray(node.children);

          if (children.length === 0) {
            delete node.children;
          }

          node.value = composeValue(node);
        },
      });

      result.tree = tree;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.log(err);
    result.message = err;
  }

  return result;
};

export const addNewDeviceToDB = async ({ id, topologyList }) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await newDeviceDervice.importNewDeviceToDB({
      id,
      topologyList,
    });

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.log(err);
    result.message = err;
  }

  return result;
};
