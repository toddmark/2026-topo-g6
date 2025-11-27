import EdgeTool from "../edge.c";

class CollapseEdge extends EdgeTool {
  constructor(edges, options) {
    super(edges, options);
    this.collapseEdges = [];
    this.unCollapseEdge = [];
    this.getParrallelEdge();
  }
  // 工具栏操作-折叠多链路
  collapseMultiEdge({ graph }) {
    this.collapseEdges = [];
    this.unCollapseEdge = [];
    Object.keys(this.multiEdges).forEach((key) => {
      // key 包含了 id-to-id 其实是两个端点，后面有用
      const edges = this.multiEdges[key];
      edges.forEach((edge) => {
        const edgeItem = graph.findById(edge.id);
        if (edgeItem) {
          graph.hideItem(edgeItem);
          this.unCollapseEdge.push(edgeItem);
        }
      });

      // 分离key，基于key的分离结果创建新的链路，该链路的数据，取决于edges里面的alarmCount 和 maxLevel 的最大值
      const [source, target] = key.split("-");
      let maxAlarmCount = 0;
      let maxLevel = 0;

      // 遍历所有边，找出alarmCount和maxLevel的最大值
      edges.forEach((edge) => {
        if (edge.maxLevel > maxLevel) {
          maxLevel = edge.maxLevel;
        }
      });

      // 合并链路求总共的告警数量
      edges.forEach((edge) => {
        if (edge.maxLevel === maxLevel) {
          maxAlarmCount += edge.alarmCount;
        }
      })

      // 创建新的聚合链路
      const isExist = graph.findById(`aggregate-${key}`);
      if (isExist) {
        return;
      }
      const aggregateEdge = graph.addItem("edge", {
        id: `aggregate-${key}`,
        config: {
          notSave: true,
        },
        source: source,
        target: target,
        alarmCount: maxAlarmCount,
        maxLevel: maxLevel,
        isAggregate: true, // 标记为聚合链路
      });
      this.collapseEdges.push(aggregateEdge);

      setTimeout(() => {
        this.edges.forEach((edge) => {
          const item = graph.findById(edge.id);
          item?.toBack();
        })
      }, 200);
    });
  }

  // 工具栏操作-展开多链路
  unCollapseMultiEdge({graph}) {
    this.collapseEdges.forEach(item => {
      graph.removeItem(item);
    });
    this.unCollapseEdge.forEach(item => {
      graph.showItem(item);
    })

    this.collapseEdges = [];
    this.edges.forEach((edge) => {
      const item = graph.findById(edge.id);
      item?.toBack();
      console.log('edge',edge.id);
      if (edge.id.includes('aggregate')) {
        const edgeItem = graph.findById(edge.id);
        graph.removeItem(edgeItem);
      }
    })
  }
}

export default CollapseEdge;
