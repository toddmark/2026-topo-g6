class GraphTool {
  constructor(graph) {
    this.graph = graph || null;
    this.graphTool = null;
  }

  clearEagleEye() {
    this.graph.emit('afterrender');
  }
}


export default GraphTool;
