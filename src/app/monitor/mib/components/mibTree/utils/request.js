import mibService from "@/api/monitor/mibService.js";
import { getObject, getArray, getString } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree";
import utils from "@/utils/utils";

const { uuid } = utils;

export const queryAllMibTree = async (args = {}) => {
  const { manufacturerOptions } = args;
  const result = { success: false, data: [], res: null, message: "" };

  try {
    const res = await mibService.queryAllMibTree();

    if (res.status === 200) {
      result.success = true;
      const treeData = [];
      const resData = getObject(res.data);

      // 拼装level1 and level2
      for (const entry of Object.entries(resData)) {
        const manufacturerName = getString(entry[0]);
        const mibList = getArray(entry[1]);
        const label = manufacturerOptions[manufacturerName]
          ? manufacturerOptions[manufacturerName]
          : manufacturerName;
        const isLeaf = mibList.length === 0;
        const childModels = isLeaf
          ? []
          : mibList.map((e) => ({
              manufacturerId: manufacturerName,
              nodeId: uuid(),
              id: e.id,
              label: e.mibName,
              iconType: "document",
              isLeaf: e.containsChild ? false : true,
              childModels: e.mibInfoModel ? [e.mibInfoModel] : [],
            }));

        const data = {
          manufacturerId: manufacturerName,
          nodeId: uuid(),
          iconType: "manufacturer",
          id: manufacturerName,
          label,
          isLeaf,
          childModels,
        };

        // common放置顶部
        if (manufacturerName === "common") {
          treeData.unshift(data);
        } else {
          treeData.push(data);
        }
      }

      // 拼装level > 2
      result.data = levelOrderTraversal({
        root: treeData,
        children: "childModels",
        cb: ({ node, level, parentList }) => {
          // console.log(parentList);
          if (level > 2) {
            const topParent = parentList[parentList.length - 1];
            // 每个子节点都要带有顶层的厂商标识
            node.manufacturerId = topParent.manufacturerId;
            node.nodeId = uuid();

            const childModels = getArray(node.childModels);

            if (
              node.smiType === "OBJECT-IDENTIFIER" ||
              childModels.length > 0
            ) {
              node.iconType = 1;
            } else {
              node.iconType = 2;
            }

            node.isLeaf = childModels.length === 0;
          }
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
