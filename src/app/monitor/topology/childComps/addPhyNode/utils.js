export const createHostToSoftwareEdge = ({ sourceNode, targetNode, self }) => {
  // !crazy: 这个地方一定要用新对象，因为g6 的 getModel 竟然依赖创建前的新对象
  let edge = {
    config: {
      notSave: true,
      resourceInfo: null,
      arrow: "topo-line",
      isVirtualEdge: true,
      disableLineDash: true,
    },
    source: "",
    target: "",
    label: "",
    resourceClass: "",
    style: { lineDash: [10, 2, 2, 4] },
    labelCfg: {
      style: {
        fill: self.topoConfig.labelColor,
      },
    },
  };
  const sourceNodeModel = sourceNode.getModel();
  console.log(`☢️ ~ createHostToSoftwareEdge ~ sourceNodeModel:`, sourceNodeModel)
  const targetNodeModel = targetNode.getModel();
  console.log(`☢️ ~ createHostToSoftwareEdge ~ targetNodeModel:`, targetNodeModel)
  edge.source = sourceNodeModel.id;
  edge.target = targetNodeModel.id;

  edge.id = `temp_${(Math.random() + 1)
    .toString(36)
    .substring(7)}_${new Date().getSeconds()}`;

  return edge;
};
