import { preorderTraversal } from "@/utils/tree";

// 有全网拓扑图，那么默认是全网拓扑图
// 否则是第一个叶子节点
export const getDefaultSelectNode = (args = {}) => {
  const { root } = args;
  let firstLeafNode = null;
  // 全网拓扑图
  let defaultTopologyNode = null;

  preorderTraversal({
    root,
    cb({ node, level, parent }) {
      if (!firstLeafNode && node.isLeaf) {
        firstLeafNode = node;
      }

      if (!defaultTopologyNode && node.name === "default_topology") {
        defaultTopologyNode = node;
      }

      if (defaultTopologyNode) {
        return true;
      }
    },
  });
  console.log('!!!', firstLeafNode)
  return defaultTopologyNode || firstLeafNode;
};
