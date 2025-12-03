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

  return edge;
};

export const getDefaultTableConfig = () => {
  return {
    selectMode: "multi",
    // propHeight: "70vh",
    // refresh: {
    //   topics: ""
    // },
    columns: [
      {
        name: "label",
        label: "资源名称",
        width: 120,
      },
      {
        name: "ip",
        label: "管理IP",
        type: "IP",
        width: 150,
        widthFixed: true,
      },
      {
        name: "metaClass",
        label: "资源类型",
        width: 80,
        type: "meta",
      },
      {
        name: "monitorState",
        label: "管理状态",
        width: 120,
        type: "template",
        enum: "monitor_state",
      },
      {
        name: "workingState",
        label: "运行状态",
        width: 120,
        type: "template",
        enum: "monitor_working_state",
      },
      {
        name: "description",
        label: "描述",
        width: 120,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};
