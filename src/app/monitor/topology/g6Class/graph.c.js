import G6 from "@antv/g6";
import { allNodesIsSyncNode } from "../g6Assets/utils";
import { updateArrowColor } from "../g6Assets/utils.js";

class GraphTool {
  constructor(graph) {
    this.graph = graph || null;
    this.graphTool = null;
    if (graph) {
      this.saveData = graph.save();
      this.needAutoLayout = allNodesIsSyncNode(structuredClone(this.saveData.nodes));
    }
  }

  clearEagleEye(minimap) {
    console.log(`☢️ ~ GraphTool ~ clearEagleEye ~ minimap:`, minimap)
    if (this.graph) {
      if (typeof minimap?.updateCanvas === 'function') {
        minimap.updateCanvas();
      }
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
  updateElementAlarmByResourceId(resourcesList, options) {
    // 触发了更新告警，需要同步刷新左侧树，无论是否真的有告警
    options?.self.getLeftTree()?.getCategoryTree();

    // 查找当前拓扑图的图元和链路，更新告警数量和最大告警等级
    // resourcesList:[
    //   {"alarmCount":1,"maxLevel": 5,"resourceId":87},
    //   {"alarmCount":1,"maxLevel":5,"resourceId":95},
    //   {"alarmCount":1,"maxLevel": 5,"resourceId":93}
    // ]
    if (!this.graph || !resourcesList || !Array.isArray(resourcesList) || resourcesList.length === 0) {
      return;
    }

    // 创建资源映射以便快速查找
    const resourceMap = new Map();
    resourcesList.forEach(resource => {
      resourceMap.set(resource.resourceId, {
        alarmCount: resource.alarmCount,
        maxLevel: resource.maxLevel
      });
    });

    // 获取所有节点和边
    const nodes = this.graph.getNodes();
    const edges = this.graph.getEdges();

    // 遍历节点，更新匹配resourceId的节点告警信息
    nodes.forEach(node => {
      const model = node.getModel();
      if (model && model.resourceId && resourceMap.has(model.resourceId)) {
        const resource = resourceMap.get(model.resourceId);
        node.update({
          alarmCount: resource.alarmCount,
          maxLevel: resource.maxLevel
        });
      }
    });

    // 遍历边，更新匹配resourceId的边告警信息
    edges.forEach(edge => {
      const model = edge.getModel();
      if (model && model.resourceId && resourceMap.has(model.resourceId)) {
        const resource = resourceMap.get(model.resourceId);
        // 从上下文获取告警级别配置，如果不存在则使用空数组
        const alarmLevelConfig = Array.isArray(this.alarmLevelConfig) ?
          this.alarmLevelConfig : [];

        const updatedModel = updateArrowColor(model, {
          AlarmLevel: alarmLevelConfig,
          updateModel: {
            alarmCount: resource.alarmCount,
            maxLevel: resource.maxLevel
          }
        });

        edge.update({
          alarmCount: resource.alarmCount,
          maxLevel: resource.maxLevel,
          style: updatedModel.style
        });
      }
    });

  }
}

export default GraphTool;
