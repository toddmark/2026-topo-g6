// 通用函数：剔除节点和边中的alarmCount属性
const removeAlarmCount = (topoData) => {
  // 处理节点，剔除alarmCount属性
  const processedNodes = topoData.nodes.map(node => {
    const newNode = { ...node };
    delete newNode.alarmCount;
    return newNode;
  });

  // 处理边，剔除alarmCount属性
  const processedEdges = topoData.edges.map(edge => {
    const newEdge = { ...edge };
    delete newEdge.alarmCount;
    return newEdge;
  });

  return { nodes: processedNodes, edges: processedEdges };
};

const showPort = (topoData) => {
  // 遍历所有边，确保linkLabelType包含"port"
  topoData.edges.forEach(edge => {
    if (!edge.config?.linkLabelType?.includes("port")) {
      edge.config.linkLabelType.push("port");
    }
  });
  return topoData;
}

// 处理拓扑数据：先剔除告警计数，再确保端口标签可见
const processTopoData = (topoData) => {
  topoData = structuredClone(topoData);
  topoData = removeAlarmCount(topoData);
  topoData = showPort(topoData);
  return topoData;
};

// 抽象的计算规则方法，用于处理拓扑数据筛选
const filterTopoDataBySelection = (graph) => {
  // 获取所有选中的节点
  const selectedNodes = graph.findAllByState("node", "selected");
  // 获取完整拓扑数据
  const fullTopoData = graph.save();

  // 如果没有选中的节点，返回处理后的完整拓扑图
  if (selectedNodes.length === 0) {
    const processedData = processTopoData(fullTopoData);
    return structuredClone(processedData);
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

  // 筛选需要保留的节点
  const filteredNodes = fullTopoData.nodes.filter((node) =>
    nodeIds.has(node.id)
  );

  // 筛选需要保留的边（连接的两个节点都在保留列表中）
  const filteredEdges = fullTopoData.edges.filter((edge) => {
    return nodeIds.has(edge.source) && nodeIds.has(edge.target);
  });

  // 构建筛选后的拓扑数据
  const filteredData = { nodes: filteredNodes, edges: filteredEdges };

  // 对筛选后的拓扑数据进行处理
  const processedData = processTopoData(filteredData);

  return structuredClone(processedData);
};

export { filterTopoDataBySelection };
