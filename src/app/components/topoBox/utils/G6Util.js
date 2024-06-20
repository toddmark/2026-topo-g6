import G6 from "@antv/g6";

import registNode from "./regist/node";
import { TOPO_NODE } from "./constant";

export default class G6Util {
  graph = null;

  constructor() {}

  regist = () => {
    registNode({ G6UtilIns: this });
  };

  unregist = () => {
    registNode({}, true);
  };

  init = (params = {}) => {
    const { minimapContainer, ...restParams } = params;
    const grid = new G6.Grid({
      img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDBIMVYxSDIwVjBaIiBmaWxsPSIjREZERkRGIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8cGF0aCBkPSJNMSAyMEwxIDBMMi4wMjY1NmUtMDYgMEwyLjAyNjU2ZS0wNiAyMEgxWiIgZmlsbD0iI0RGREZERiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+Cg==",
    });
    const minimap = new G6.Minimap({
      size: [200, 150],
      container: minimapContainer,
    });

    if (this.graph) {
      this.graph.destroy();
    }

    const plugins = [grid, minimap];

    // 在组件挂载时创建图实例
    this.graph = new G6.Graph({
      modes: {
        default: ["drag-canvas", "zoom-canvas", "drag-node", TOPO_NODE],
      },
      nodeStateStyles: {
        selected: {
          fill: "rgba(0,179,254,0.6)",
          lineWidth: 2,
          radius: 3,
          stroke: "#00B5FF",
        },
      },
      plugins,
      linkCenter: true,
      animate: true,
      fitView: true,
      fitViewPadding: 20,
      defaultEdge: {
        style: {
          stroke: "#66bc57", // 默认边颜色
        },
      },
      ...restParams,
    });
  };

  cleanUp = () => {
    this.unregist();
    this.graph.off();
    this.graph.destroy();
    this.graph = null;
  };
}
