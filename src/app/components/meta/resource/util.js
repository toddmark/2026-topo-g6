import {
  levelOrderTraversal,
  preorderTraversal,
  filterTree,
} from "@/utils/tree";
import { getArray } from "@/utils/index";

const isLeafNode = ({ node }) => {
  const children = getArray(node.children);
  const ifLeafNode = children.length === 0;
  return ifLeafNode;
};

export const filterNode = ({ tree, childFilterArr, onlyShowLeafNode }) => {
  // 标记目标节点
  const markedTree = levelOrderTraversal({
    root: tree,
    cb: ({ node, parentList }) => {
      const ifLeafNode = isLeafNode({ node });

      if (ifLeafNode) {
        const nodes = [...parentList, node];
        const ifIncludes = nodes.some((node) =>
          childFilterArr.includes(node.name)
        );

        if (ifIncludes) {
          nodes.forEach((node) => {
            node._flag = true;
          });
        }
      }
    },
  });

  // 根据flag过滤节点
  let filteredTree = filterTree({
    root: markedTree,
    condition: ({ node }) => node._flag,
  });

  const leafNodes = [];
  // 先序遍历找到第一个叶子节点
  preorderTraversal({
    root: filteredTree,
    cb: ({ node }) => {
      const ifLeafNode = isLeafNode({ node });

      if (ifLeafNode) {
        leafNodes.push(node);
      }
    },
  });

  const firstLeafNode = leafNodes[0];

  if (onlyShowLeafNode) {
    filteredTree = leafNodes;
  }

  return { filteredTree, firstLeafNode, leafNodes };
};
