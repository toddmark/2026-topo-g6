import G6, { Edge } from "@antv/g6";
import { getLinkSubTitleColor } from "../../g6Assets/utils";
class EdgeTool {
  constructor(edges, options) {
    this.edges = edges || [];
    this.edgesCollect = {};
    this.edgesCollectKeys = [];
    this.options = options || {};
    this.multiEdges = {};

    this.getParrallelEdge();
  }

  static isBlockLink(edge) {
    return edge.stpStatus !== "0" && edge.resourceId;
  }

  static getSubTitleColor(edgeModel) {
    if (
      ["#ffffff", "#000000"].includes(edgeModel.config?.linkSubTitleBgColor)
    ) {
      return getLinkSubTitleColor();
    }
    if (!edgeModel.config.linkSubTitleBgColor) {
      return getLinkSubTitleColor();
    }
    return edgeModel.config?.linkSubTitleBgColor || "#fff";
  }

  // 获取【端点id-端点id ]为key，链路model为value的集合
  getParrallelEdge() {
    this.edges.forEach((edge, i) => {
      const model = edge;
      const currentKey = `${model.source}-${model.target}`;
      const reverseKey = `${model.target}-${model.source}`;

      if (this.edgesCollect[currentKey] || this.edgesCollect[reverseKey]) {
        if (!edge.isAggregate) {
          if (this.edgesCollect[currentKey]) {
            this.edgesCollect[currentKey].push(edge);
          } else {
            this.edgesCollect[reverseKey].push(edge);
          }
        }
      } else {
        this.edgesCollect[currentKey] = [edge];
      }
    });
    this.edgesCollectKeys = Object.keys(this.edgesCollect);
    this.edgesCollectKeys.forEach((item) => {
      if (this.edgesCollect[item].length > 1) {
        this.multiEdges[item] = this.edgesCollect[item];
      }
    });
    return this.edgesCollect;
  }

  // 设置满足条件的多链路边为组曲线
  setEdgeToParalle() {
    console.log("🍪 this.edgesCollectKeys", this.edgesCollect);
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

  showControlPoints(graph) {
    graph.getEdges().forEach((edge) => {
      const { style } = edge.getModel();
      edge.update({
        style: {
          ...style,
          lineAppendWidth: 16,
        },
        hideControlPoints: false,
      });
    });
  }

  hideControlPoints(graph) {
    graph.getEdges().forEach((edge) => {
      const { style } = edge.getModel();
      edge.update({
        style: {
          ...style,
          lineAppendWidth: 0,
        },
        hideControlPoints: true,
      });
    });
  }
}

export default EdgeTool;
