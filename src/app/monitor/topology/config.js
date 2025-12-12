export const getNodeLabelOptions = () => {
  return [
    {
      value: "labelName",
      label: "图元名称",
    },
    {
      value: "resourceName",
      label: "资源名称",
    },
    {
      value: "manageIP",
      label: "管理IP",
    },
    {
      value: "MACaddress",
      label: "MAC地址",
    },
  ];
};

const getDefaultId = () => {
  return `temp_${(Math.random() + 1)
    .toString(36)
    .substring(7)}_${new Date().getSeconds()}`;
};

const getDefaultLabel = () => {
  return `未命名节点_${new Date().toLocaleTimeString().substring(3)}`;
};

export const getDefaultTopoNodeData = (args = {}) => {
  const { nodeParams = {} } = args;
  const nodeLabelOptions = getNodeLabelOptions();

  return {
    type: "topo-node",
    id: getDefaultId(),
    label: getDefaultLabel(),
    width: 50,
    height: 50,
    style: {
      text: {
        color: "#000",
      },
    },
    labelCfg: {},
    img: "topology_node_default",
    config: {
      nodeType: "topo-node",
      tipInfo: [],
      contextMenuInfo: [],
      performance: {},
      isVirtualNode: false,
      virtualNode: {},
      nodeLabelType: [nodeLabelOptions[1].value],
      isLock: false,
      resourceInfo: {},
    },
    showHalo: false,
    showLabel: true,
    ...nodeParams,
  };
};

const getVirtualNodeData = (args = {}) => {
  const { nodeParams = {} } = args;
  const nodeLabelOptions = getNodeLabelOptions();

  return {
    type: "topo-node",
    id: getDefaultId(),
    label: "",
    width: 50,
    height: 50,
    style: {
      text: {
        color: "#eee",
      },
    },
    labelCfg: {},
    img: "topology_node_default",
    config: {
      nodeType: "topo-node",
      tipInfo: [],
      contextMenuInfo: [],
      performance: {},
      isVirtualNode: false,
      virtualNode: {},
      nodeLabelType: [nodeLabelOptions[0].value],
      isLock: false,
      isVirtualNode: true,
      nodeLayer: 1,
    },
    showHalo: false,
    showLabel: true,
    ...nodeParams,
  };
};

export const getTopoNodeData = (args = {}) => {
  const { type } = args;

  // 示意图元
  if (type === "virtualNode") {
    return getVirtualNodeData(args);
  } else {
    return getDefaultTopoNodeData(args);
  }
};

export const getTopoLineData = (args = {}) => {
  const { lineParams = {} } = args;
  return {
    type: "topo-line",
    id: getDefaultId(),
    style: {
      stroke: "#66bc57",
    },
    config: {
      lineType: "topo-line",
      ...lineParams.config,
    },
    ...lineParams,
  };
};
