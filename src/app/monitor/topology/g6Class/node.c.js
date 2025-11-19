/**
 * 节点工具类 - 用于处理拓扑图中节点的布局和配置
 * 主要功能：
 * 1. 区分有位置信息和无位置信息的节点
 * 2. 为无位置节点计算布局位置
 * 3. 应用全局配置到节点
 */
import { globalConfigApplyElement } from "../g6Assets/utils.js";
import { calculateNodePositions } from "./utils/node.c.util.js";

class NodeTool {
  /**
   * 构造函数
   * @param {Object} save - 包含节点数据的对象
   * @param {Array} save.nodes - 节点数组，数据来源于服务端而非graph
   */
  constructor(save) {
    // 注意：这里的数据一定要是服务端的数据而不是 graph 的数据
    // 因为 graph 会自动将 boolean = false 的值处理为 0
    this.nodes = save.nodes;
    this.hasPosNode = [];    // 存储有位置信息的节点
    this.nullPosNode = [];   // 存储无位置信息的节点
  }

  /**
   * 获取没有x坐标位置的节点
   * @returns {Array} 无位置信息的节点数组
   *
   * 功能说明：
   * - 将节点分为两类：有位置信息的节点和无位置信息的节点
   * - 这类数据一般是后端直接同步的数据，可能缺少位置信息
   */
  getNullXNode() {
    // 过滤出有位置信息的节点（x坐标不为null）
    this.hasPosNode = this.nodes.filter((item) => item.x !== null);
    // 过滤出无位置信息的节点（x坐标为null）
    this.nullPosNode = this.nodes.filter((item) => item.x === null);
    return this.nullPosNode;
  }

  /**
   * 为无位置节点计算并应用布局位置
   * @param {Object} graph - G6图形实例
   *
   * 功能说明：
   * - 获取视口中心点作为布局参考点
   * - 计算无位置节点的新坐标
   * - 更新图中对应节点的位置
   */
  layoutNullPosNode (graph){
    // 获取视口中心点坐标
    const viewPortCenterPoint = graph.getViewPortCenterPoint();
    // 将视口中心点转换为图形坐标系中的点
    const startPos = graph.getPointByClient(viewPortCenterPoint.x, viewPortCenterPoint.y);

    // 处理已有节点的重叠问题
    this.resolveExistingNodeOverlaps(graph);

    // 计算节点位置
    const newPos = calculateNodePositions(this.nullPosNode, this.hasPosNode, {
      startX: startPos.x - viewPortCenterPoint.x,      // 起始X坐标
      startY: startPos.y - viewPortCenterPoint.y/2,    // 起始Y坐标
      spacing: 200,    // 节点间距（增加缓冲空间）
      nodeSize: 120,   // 节点大小（减小冲突检测范围）
      rowHeight: 150,  // 行高（增加垂直间距）
      maxNodesPerRow: 8, // 减少每行节点数，避免拥挤
    })

    // 遍历计算出的新位置，更新图中对应节点
    newPos.forEach((node) => {
      const existNode = graph.findById(node.id);
      if (existNode) {
        existNode.update({
          x: node.x,
          y: node.y,
        });
      }
    });

    // 最终验证：确保所有节点（包括新布局的节点）都没有重叠
    this.finalOverlapCheck(graph);
  }

  /**
   * 最终检查所有节点是否还有重叠，如果有则进行微调
   * @param {Object} graph - G6图形实例
   */
  finalOverlapCheck(graph) {
    const allNodes = [...this.hasPosNode, ...this.nullPosNode];
    const nodeSize = 120;
    const threshold = nodeSize * 1.5;

    let hasOverlap = false;

    // 检查所有节点对是否重叠
    for (let i = 0; i < allNodes.length; i++) {
      const nodeA = allNodes[i];
      if (nodeA.x === null || nodeA.y === null) continue;

      for (let j = i + 1; j < allNodes.length; j++) {
        const nodeB = allNodes[j];
        if (nodeB.x === null || nodeB.y === null) continue;

        const distance = Math.sqrt(Math.pow(nodeA.x - nodeB.x, 2) + Math.pow(nodeA.y - nodeB.y, 2));

        if (distance < threshold) {
          hasOverlap = true;
          console.warn(`发现重叠节点: ${nodeA.id} 和 ${nodeB.id}, 距离: ${distance}`);

          // 进行微调：将nodeB向外移动
          const angle = Math.atan2(nodeB.y - nodeA.y, nodeB.x - nodeA.x);
          const moveDistance = threshold - distance + 10; // 额外增加10px缓冲

          const newX = nodeB.x + Math.cos(angle) * moveDistance;
          const newY = nodeB.y + Math.sin(angle) * moveDistance;

          const graphNode = graph.findById(nodeB.id);
          if (graphNode) {
            graphNode.update({ x: newX, y: newY });
            nodeB.x = newX;
            nodeB.y = newY;
          }
        }
      }
    }

    if (hasOverlap) {
      console.log('已完成重叠节点的微调');
    } else {
      console.log('所有节点布局正常，无重叠');
    }
  }

  /**
   * 解决已有节点的重叠问题
   * @param {Object} graph - G6图形实例
   */
  resolveExistingNodeOverlaps(graph) {
    const existingNodes = this.hasPosNode;
    const nodeSize = 120; // 与布局参数保持一致
    const threshold = nodeSize * 1.5; // 冲突检测阈值，与工具函数保持一致

    let hasChanges = true;
    let iterations = 0;
    const maxIterations = 10; // 防止无限循环

    // 递归处理，直到没有重叠或达到最大迭代次数
    while (hasChanges && iterations < maxIterations) {
      hasChanges = false;
      iterations++;

      for (let i = 0; i < existingNodes.length; i++) {
        const nodeA = existingNodes[i];
        if (nodeA.x === null || nodeA.y === null) continue;

        for (let j = i + 1; j < existingNodes.length; j++) {
          const nodeB = existingNodes[j];
          if (nodeB.x === null || nodeB.y === null) continue;

          // 计算距离
          const distance = Math.sqrt(Math.pow(nodeA.x - nodeB.x, 2) + Math.pow(nodeA.y - nodeB.y, 2));

          // 如果距离小于阈值，则重新排列nodeB
          if (distance < threshold) {
            // 使用螺旋式偏移算法，避免简单的线性偏移导致新的重叠
            const angle = Math.atan2(nodeB.y - nodeA.y, nodeB.x - nodeA.x);
            const offsetX = Math.cos(angle) * threshold * 1.2;
            const offsetY = Math.sin(angle) * threshold * 1.2;

            const newX = nodeB.x + offsetX;
            const newY = nodeB.y + offsetY;

            // 更新图中节点位置
            const graphNode = graph.findById(nodeB.id);
            if (graphNode) {
              graphNode.update({ x: newX, y: newY });
              // 同步更新本地数据
              nodeB.x = newX;
              nodeB.y = newY;
              hasChanges = true;
            }
          }
        }
      }
    }

    if (iterations >= maxIterations) {
      console.warn('resolveExistingNodeOverlaps: 达到最大迭代次数，可能仍有重叠');
    }
  }

  /**
   * 应用全局配置到无位置节点
   * @param {Object} params - 参数对象
   * @param {Object} params.graph - G6图形实例
   * @param {Object} params.config - 全局配置对象
   *
   * 功能说明：
   * - 将全局配置应用到所有无位置信息的节点
   * - 如果没有无位置节点则直接返回
   * - 通过globalConfigApplyElement函数处理配置应用
   */
  applyGlobalConfig({graph, config}) {
    // 如果没有无位置节点，直接返回
    if (this.nullPosNode.length === 0) {
      return;
    }

    // 遍历所有无位置节点，应用全局配置
    this.nullPosNode.forEach((item) => {
      const existNode = graph.findById(item.id);
      if (existNode) {
        // 获取节点的当前模型数据
        const model = existNode.getModel();
        // 应用全局配置到节点模型
        const newModel = globalConfigApplyElement(model, config)
        // 更新节点
        existNode.update(newModel);
      }
    });
  }
}

// 导出NodeTool类供其他模块使用
export default NodeTool;
