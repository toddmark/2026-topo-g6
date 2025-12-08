// 抽象的计算规则方法，用于处理拓扑数据筛选
const filterTopoDataBySelection = (graph) => {
  // 获取所有选中的节点
  const selectedNodes = graph.findAllByState("node", "selected");

  // 如果没有选中的节点，返回完整拓扑图
  if (selectedNodes.length === 0) {
    return graph.save();
  }

  // 收集所有需要保留的节点ID
  const nodeIds = new Set();

  // 收集选中节点的ID
  selectedNodes.forEach((node) => {
    nodeIds.add(node.getID());
  });

  // 收集选中节点的一度邻居节点ID
  selectedNodes.forEach((selectedNode) => {
    // 获取节点的所有邻居节点
    const neighbors = graph.getNeighbors(selectedNode);
    neighbors.forEach((neighbor) => {
      nodeIds.add(neighbor.getID());
    });
  });

  // 获取完整拓扑数据
  const fullTopoData = graph.save();

  // 筛选需要保留的节点
  const filteredNodes = fullTopoData.nodes.filter((node) =>
    nodeIds.has(node.id)
  );

  // 筛选需要保留的边（连接的两个节点都在保留列表中）
  const filteredEdges = fullTopoData.edges.filter((edge) => {
    return nodeIds.has(edge.source) && nodeIds.has(edge.target);
  });

  // 返回筛选后的拓扑数据
  return {
    nodes: filteredNodes,
    edges: filteredEdges,
  };
};

export { filterTopoDataBySelection };
