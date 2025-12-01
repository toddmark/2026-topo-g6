function findNode(nodes, id) {
  if (!nodes || !Array.isArray(nodes)) {
    return false;
  }

  for (let node of nodes) {
    // 检查当前节点是否有匹配的topoId
    if (node.id === id) {
      return true;
    }

    // 递归检查子节点
    if (node.children && Array.isArray(node.children)) {
      const found = findNode(node.children, id);
      if (found) {
        return true;
      }
    }
  }
  return false;
}
const checkHasTopo = ({ topoId, leftTreeVM }) => {
  const treeData = leftTreeVM.treeData;
  console.log(`☢️ ~ checkHasTopo ~ treeData:`, treeData)

  // 写个算法找到 treeData 树结构是否包含有 topoId的节点，有就返回 true 没有就false
  if (!treeData || !Array.isArray(treeData)) {
    return false;
  }

  // 递归查找树结构中的节点

  return findNode(treeData, topoId);
}

export {
  checkHasTopo,
}
