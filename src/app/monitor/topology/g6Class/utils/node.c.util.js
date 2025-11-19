
/**
 * 计算新节点的位置，确保从左到右排列，每行最多10个节点，且不与现有节点重叠
 * @param {Array} newNodes 要添加的新节点数据数组（至少包含id属性）
 * @param {Object} options 布局选项
 * @param {number} options.startX 起始X坐标
 * @param {number} options.startY 起始Y坐标
 * @param {number} options.spacing 节点之间的水平间距
 * @param {number} options.nodeSize 节点大小（用于碰撞检测）
 * @param {number} options.rowHeight 行高（换行时的垂直距离）
 * @param {number} options.maxNodesPerRow 每行最多节点数，默认为10
 * @returns {Array} 带有计算后x,y坐标的节点数组
 */
function calculateNodePositions(newNodes, existingNodes, options = {}) {
  // 默认配置
  const {
    startX = 50,
    startY = 100,
    spacing = 80,
    nodeSize = 40,
    rowHeight = 100,
    maxNodesPerRow = 10, // 新增：每行最多节点数，默认为10
  } = options;

  // 获取所有已有节点的位置信息
  // const existingNodes = graph.getAllNodes().map((node) => node.getModel());

  // 存储所有节点（包括现有和将要添加的）的位置，用于冲突检测
  const allNodePositions = [
    ...existingNodes.map((node) => ({ x: node.x, y: node.y })),
  ];

  // 当前行的节点计数和当前行号
  let nodesInCurrentRow = 0;
  let currentRow = 0;

  // 计算每个新节点的位置
  return newNodes.map((node) => {
    // 检查是否需要换行（达到每行最大节点数）
    if (nodesInCurrentRow >= maxNodesPerRow) {
      currentRow++;
      nodesInCurrentRow = 0;
    }

    // 计算初始位置：根据当前行和列
    let x = startX + nodesInCurrentRow * spacing;
    let y = startY + currentRow * rowHeight;

    // 检查位置是否冲突，若冲突则调整
    let conflict = checkPositionConflict(x, y, allNodePositions, nodeSize);

    // 如果有冲突，尝试在当前行寻找下一个可用位置
    let offset = 1;
    while (conflict) {
      // 计算偏移位置
      let newX = startX + (nodesInCurrentRow + offset) * spacing;
      let newY = y; // 先在当前行尝试

      // 检查偏移位置是否超出当前行最大节点数限制
      if (nodesInCurrentRow + offset >= maxNodesPerRow) {
        // 超出当前行限制，换行
        newY = startY + (currentRow + 1) * rowHeight;
        newX = startX; // 新行的第一个位置
      }

      // 再次检查冲突
      conflict = checkPositionConflict(newX, newY, allNodePositions, nodeSize);

      if (!conflict) {
        // 找到可用位置，更新坐标
        x = newX;
        y = newY;

        // 如果换行了，更新行号和计数器
        if (nodesInCurrentRow + offset >= maxNodesPerRow) {
          currentRow++;
          nodesInCurrentRow = 0;
        }
      } else {
        offset++;
      }

      // 防止无限循环（实际应用中可根据需要调整）
      if (offset > 20) {
        console.warn("难以找到合适的位置，可能节点过于密集");
        break;
      }
    }

    // 更新当前行计数
    nodesInCurrentRow++;

    // 将计算好的位置添加到位置列表中，用于后续节点的冲突检测
    allNodePositions.push({ x, y });
    node.x = x;
    node.y = y;

    // 返回带有位置信息的节点
    return {
      ...node,
      x,
      y,
    };
  });
}

/**
 * 检查指定位置是否与现有节点位置冲突
 * @param {number} x 检查的X坐标
 * @param {number} y 检查的Y坐标
 * @param {Array} nodePositions 现有节点位置数组
 * @param {number} nodeSize 节点大小
 * @returns {boolean} 是否存在冲突
 */
function checkPositionConflict(x, y, nodePositions, nodeSize) {
  // 进一步增加冲突检测的阈值，确保更安全的间距
  const threshold = nodeSize * 1.5; // 增加到1.5倍节点大小作为安全距离

  return nodePositions.some((pos) => {
    // 计算欧几里得距离
    const distance = Math.sqrt(Math.pow(pos.x - x, 2) + Math.pow(pos.y - y, 2));
    // 距离小于阈值则认为冲突
    return distance < threshold;
  });
}

export {
  calculateNodePositions,
}
