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
    // 先停止当前布局
    this.graph.destroyLayout();

    // 获取图形数据
    const data = this.graph.save();

    // 获取节点数量
    const nodeCount = data.nodes?.length || 0;

    // 标记是否已经显示过完成提示
    let hasShownComplete = false;

    // 使用 dagre 布局作为基础布局
    this.graph.updateLayout({
      type: 'dagre',
      rankdir: 'TB',
      align: 'UL',
      ranksep: 100,  // 层级间距
      nodesep: 80,   // 节点间距
      controlPoints: true,
      sortByCombo: false,
      workerEnabled: true,
      onLayoutEnd: () => {
        console.log("hasShownComplete")
        // 确保只显示一次完成提示
        if (!hasShownComplete) {
          hasShownComplete = true;
          setTimeout(() => {
            self.$message.success("自动布局完成");
            // 最终调整视图
            this.graph.fitView(40);
            self.save(() => {
            });
          }, 1000);
        }
      }
    });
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
