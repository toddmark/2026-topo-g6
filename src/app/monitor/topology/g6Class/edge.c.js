import G6 from "@antv/g6";

class EdgeTool {
  constructor(edges) {
    this.edges = edges || [];
    this.edgesCollect = {};
    this.edgesCollectKeys = [];
  }

  static isBlockLink(edge) {
    return edge.stpStatus !== "0";
  }

  getParrallelEdge() {
    // 收集以端点id组成key，包含链路的对象
    this.edges.forEach((edge, i) => {
      const model = edge;
      const currentKey = `${model.source}-${model.target}`;
      const reverseKey = `${model.target}-${model.source}`;

      if (this.edgesCollect[currentKey] || this.edgesCollect[reverseKey]) {
        if (this.edgesCollect[currentKey]) {
          this.edgesCollect[currentKey].push(edge);
        } else {
          this.edgesCollect[reverseKey].push(edge);
        }
      } else {
        this.edgesCollect[currentKey] = [edge];
      }
    });
    this.edgesCollectKeys = Object.keys(this.edgesCollect);
    return this.edgesCollect;
  }

  setEdgeToParalle() {
    this.edgesCollectKeys.forEach((item) => {
      if (this.edgesCollect[item].length > 1) {
        G6.Util.processParallelEdges(
          this.edgesCollect[item],
          60,
          "topo-quadratic"
        );
      }
    });
  }
}

export default EdgeTool;
