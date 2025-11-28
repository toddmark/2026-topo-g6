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
}

export default GraphTool;
