import { calculateNodePositions } from "./utils/node.c.util.js";

class NodeTool {
  constructor(save) {
    this.nodes = save.nodes;
    this.hasPosNode = [];
    this.nullPosNode = [];
  }

  getNullXNode() {
    this.hasPosNode = this.nodes.filter((item) => item.x !== null);
    this.nullPosNode = this.nodes.filter((item) => item.x === null);
    return this.nullPosNode;
  }

  layoutNullPosNode (graph){
    // const viewPoint = graph.getViewPort();
    // console.log(`☢️ ~ NodeTool ~ layoutNullPosNode ~ viewPoint:`, viewPoint)
    const viewPortCenterPoint = graph.getViewPortCenterPoint();
    console.log(`☢️ ~ NodeTool ~ layoutNullPosNode ~ viewPortCenterPoint:`, viewPortCenterPoint)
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
    console.log(`☢️ ~ NodeTool ~ layoutNullPosNode ~ newPos:`, newPos)
  }
}
export default NodeTool;
