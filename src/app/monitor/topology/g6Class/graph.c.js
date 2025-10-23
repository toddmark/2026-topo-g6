import G6 from "@antv/g6";
import { allNodesIsSyncNode } from "../g6Assets/utils";

class GraphTool {
  constructor(graph) {
    this.graph = graph || null;
    this.graphTool = null;
    if (graph) {
      this.saveData = graph.save();
      this.needAutoLayout = allNodesIsSyncNode(structuredClone(this.saveData.nodes));
    }
  }

  clearEagleEye() {
    if (this.graph) {
      // this.graph.emit("afterrender");
      // todo: 后续优化为minimap 的updateCanvas
    }
  }


  autoLayout({self}) {
    if (!this.graph) {
      return;
    }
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
      this.graph.fitView(40);
      self.save(() => {
      });
    }, 1000);
  }

  // 根据资源id更新graph 元素
  updateElementAlarmByResourceId(resourcesList) {
    // 查找当前拓扑图的图元和链路，更新告警数量和最大告警等级
    // resourcesList:[
    //   "alarmCount":1'maxLevel": 5,"resourceId":87
    //   "alarmcount":1"maxLevel":5."resourceId":95
    //   "alarmcount":1"'maxLevel.: 5."resourceId":93
    // ]
  }
}

export default GraphTool;
