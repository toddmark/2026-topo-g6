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

  return defaultTopologyNode || firstLeafNode;
};

export const getNearByLeafNode = ({ root, currentNode }) => {
  //
  let firstLeafNode = null;
  let flatRoot = [];
  const flatTree = ({ tree }) => {
    tree.forEach((element) => {
      if (element.children && element.children.length > 0) {
        flatTree({ tree: element.children });
      }
      // only find leaf
      flatRoot.push(element);
    });
    return flatRoot;
  };

  flatRoot = flatTree({ tree: root });

  const findFirstLeafNode = (tree, parentId) => {
    firstLeafNode = flatRoot.find( (element) => element.parentId === parentId && element.isLeaf && currentNode.id !== element.id);
    if (!firstLeafNode) {
      // 如果找不到合适的同级子节点，那么向上继续查询
      const parentSibling = flatRoot.filter(
        (element) => element.id === parentId
      );
      if (parentSibling.length === 1) {
        // 如果父兄弟节点只有一个，说明没有其他节点，那么继续向上查找
        parentId = parentSibling[0].parentId;
        if (parentId === 0) {
          // 如果没有父节点，那么就返回全网
          firstLeafNode = flatRoot.find(
            (element) => element.name === "default_topology"
          );
        } else {
          const newParentNodeSibling = flatRoot.filter(
            (element) => element.parentId === parentId
          );
          findFirstLeafNode(newParentNodeSibling, parentId);
        }
      }
    }
  };

  findFirstLeafNode(flatRoot, currentNode.parentId);

  return firstLeafNode;
};
