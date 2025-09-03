class GraphTool {
  constructor(graph) {
    this.graph = graph || null;
    this.graphTool = null;
  }

  clearEagleEye() {
    if (this.graph) {
      this.graph.emit('afterrender');
    }
  }
}


export default GraphTool;
