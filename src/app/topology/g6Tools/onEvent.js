import G6 from "@antv/g6";

function canvasDrop(evt) {
  const graph = this.graph;
  const type = this.$refs["topoTool"].dragElementType;
  if (["node", "edge", "cluster"].includes(type)) {
    const model = {
      id: `temp_${(Math.random() + 1).toString(36).substring(7)}`,
      label: "node",
      x: evt.x - 25,
      y: evt.y - 25,
      type: "topo-node",
      size: [50, 50],
      style: {},
      labelCfg: {},
      stroke: "black",
      img: "/static/images/topo/topo-editor/交换机.svg",
    };
    graph.addItem("node", model);
  }
}

function canvasDragend(evt) {
  // this.config.canvasX = evt.x;
  // this.config.canvasY = evt.y;
  // console.log("🚀 ~ canvasDragend ~ this:", evt)
}

function canvasClick(evt) {
  const graph = this.graph;
  const nodes = graph.findAllByState("node", "selected");
  nodes.forEach((item) => {
    item.clearStates("selected");
  });
  const edges = graph.findAllByState("edge", "selected");
  edges.forEach((item) => {
    item.clearStates("selected");
  });
}

function nodeMouseenter(evt) {
  const graph = this.graph;
  const { item } = evt;
  graph.setItemState(item, "hover", true);
  // console.log("🚀 ~ graph.on ~ item:", item)
}

function nodeMouseleave(evt) {
  const graph = this.graph;
  const { item } = evt;
  graph.setItemState(item, "hover", false);
}

function nodeClick(evt) {
  const graph = this.graph;
  const currentMode = graph.getCurrentMode();
  const node = evt.item;
  if (currentMode === "default") {
    graph.setItemState(node, "selected", !node.hasState("selected")); // 切换选中
  }
}

function edgeClick(evt) {
  const graph = this.graph;
  const { item, target } = evt;
  console.log("🚀 ~ graph.on ~ item, target:", item, target);
  graph.setItemState(item, "selected", !item.hasState("selected")); // 切换选中
}


function aftercreateedge(e) {
  const graph = this.graph;
  const edges = graph.save().edges;
  G6.Util.processParallelEdges(edges);
  graph.getEdges().forEach((edge, i) => {
    graph.updateItem(edge, {
      curveOffset: edges[i].curveOffset,
      curvePosition: edges[i].curvePosition,
    });
  });
}

export {
  canvasDrop, canvasDragend, canvasClick, nodeMouseenter, nodeMouseleave, nodeClick, edgeClick, aftercreateedge

}
