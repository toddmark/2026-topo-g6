import { globalConfigApplyElement } from "../g6Assets/utils.js";
import { calculateNodePositions } from "./utils/node.c.util.js";

class NodeTool {
  constructor(save) {
    // 注意这里的数据一定要 server 端的数据而不是 graph 的数据，因为graph 会自动将 bolean = false 的值处理为 0
    this.nodes = save.nodes;
    this.hasPosNode = [];
    this.nullPosNode = [];
  }

  getNullXNode() {
    // 这类数据一般是后端直接同步的数据
    this.hasPosNode = this.nodes.filter((item) => item.x !== null);
    this.nullPosNode = this.nodes.filter((item) => item.x === null);
    return this.nullPosNode;
  }

  layoutNullPosNode (graph){
    // const viewPoint = graph.getViewPort();
    // console.log(`☢️ ~ NodeTool ~ layoutNullPosNode ~ viewPoint:`, viewPoint)
    const viewPortCenterPoint = graph.getViewPortCenterPoint();
    const startPos = graph.getPointByClient(viewPortCenterPoint.x, viewPortCenterPoint.y);
    const newPos = calculateNodePositions(this.nullPosNode, this.hasPosNode, {
      startX: startPos.x - viewPortCenterPoint.x,
      startY: startPos.y - viewPortCenterPoint.y/2,
      spacing: 160,
      nodeSize: 160,
      rowHeight: 100,
    })

    newPos.forEach((node) => {
      const existNode = graph.findById(node.id);
      if (existNode) {
        existNode.update({
          x: node.x,
          y: node.y,
        });
      }
    });
  }

  applyGlobalConfig({graph, config}) {
    if (this.nullPosNode.length === 0) {
      return;
    }
    this.nullPosNode.forEach((item) => {
      const existNode = graph.findById(item.id);
      if (existNode) {
        const model = existNode.getModel();
        const newModel = globalConfigApplyElement(model, config)
        existNode.update(newModel);
      }
    });
  }
}
export default NodeTool;
