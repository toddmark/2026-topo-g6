import G6 from "@antv/g6";
import { allNodesIsSyncNode } from "../g6Assets/utils";

class GraphTool {
  constructor(graph) {
    this.graph = graph || null;
    this.graphTool = null;
    this.saveData = graph.save();
    this.needAutoLayout = allNodesIsSyncNode(structuredClone(this.saveData.nodes));
  }

  clearEagleEye() {
    if (this.graph) {
      this.graph.emit("afterrender");
    }
  }


  autoLayout({self}) {
    const saveData = this.graph.save();
    const subgraphLayout = new G6.Layout["circular"]({
      type: "circular",
      radius: saveData.nodes.length * 10 + 100,
    });

    subgraphLayout.init(saveData);
    subgraphLayout.execute();

    setTimeout(() => {
      this.graph.destroyLayout();
      this.graph.updateLayout({
        type: "forceAtlas2",
        preventOverlap: true,
        kr: 500,
        kg: 1,
      });
      self.$message.success("自动布局完成");
    }, 1000);
    setTimeout(() => {
      this.graph.fitView(20);
    }, 1200);
  }
}

export default GraphTool;
