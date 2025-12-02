import EdgeTool from "./edge.c";

class CollapseEdge extends EdgeTool {
  constructor(edges, options) {
    super(edges, options);
    this.collapseEdges = [];
    this.unCollapseEdge = [];
    this.getParrallelEdge();
  }
  // 工具栏操作-多链路折叠
  collapseMultiEdge({ graph }) {
    const mode = graph.getCurrentMode();
    if (mode !== "default") {
      return;
    }
    this.collapseEdges = [];
    this.unCollapseEdge = [];
    Object.keys(this.multiEdges).forEach((key) => {
      let shouldHide = false;
      // key 包含了 id-to-id 其实是两个端点，后面有用
      const edges = this.multiEdges[key];
      edges.forEach((edge) => {
        const edgeItem = graph.findById(edge.id);
        const source = graph.findById(edge.source);
        const target = graph.findById(edge.target);
        const sourceModel = source.getModel();
        const targetModel = target.getModel();
        if (!!sourceModel.comboId || !!targetModel.comboId) {
          shouldHide = true;
        } else {
          shouldHide = false;
        }
        if (edgeItem && !shouldHide) {
          graph.hideItem(edgeItem);
          this.unCollapseEdge.push(edgeItem);
        }
      });
      if (shouldHide) {
        return;
      }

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
        if (edge.alarmCount) {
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

      // 上面通过 graph.addItem 创建的聚合链路
      // 由于 graph.addItem内部会判断存在combo时，会调用内部 sortCombos 重新排序
      // sortCombos使用debounce 去抖 500ms的延迟，所以这里需要延迟500ms
      setTimeout(() => {
        this.edges.forEach((edge) => {
          const item = graph.findById(edge.id);
          item?.toBack();
        })

        graph?.getNodes()?.forEach((item) => {
          item.toFront();
        });
      }, 500);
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
