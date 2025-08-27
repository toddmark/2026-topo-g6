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
  const targetNodeModel = targetNode.getModel();
  edge.source = sourceNodeModel.id;
  edge.target = targetNodeModel.id;

  edge.id = `temp_${(Math.random() + 1)
    .toString(36)
    .substring(7)}_${new Date().getSeconds()}`;

  // 检查sourceNodeModel或targetNodeModel的parentId是否大于0
  if ((sourceNodeModel?.parentId > 0) || (targetNodeModel?.parentId > 0)) {
    // 获取对应的父节点
    const sourceParentNode = sourceNodeModel?.parentId > 0 ? self.graph.findById(sourceNodeModel.parentId) : null;
    const targetParentNode = targetNodeModel?.parentId > 0 ? self.graph.findById(targetNodeModel.parentId) : null;

    // 检查父节点是否处于折叠状态
    const isSourceParentCollapsed = sourceParentNode && sourceParentNode.getModel().collapsed;
    const isTargetParentCollapsed = targetParentNode && targetParentNode.getModel().collapsed;

    // 如果任一父节点处于折叠状态，则修改edge的style的lineDash为1
    if (isSourceParentCollapsed || isTargetParentCollapsed) {
      edge.style = {
        ...edge.style,
        lineDash: 1
      };
    }
  }

  return edge;
};
