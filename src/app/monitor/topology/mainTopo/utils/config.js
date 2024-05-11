export const getDownLinkConfig = () => {
  const defaultDownLinkConfig = {
    visible: false,
    loading: false,
    topoData: null,
    model: null,
    timeStamp: null,
  };

  return defaultDownLinkConfig;
};

export const getLayoutMap = (params = {}) => {
  const { nodes = [] } = params;

  const layoutMap = {
    // label: "同心圆",
    concentric: {
      type: "concentric",
      nodeSize: 200, // 可选
      sortBy: "x",
      preventOverlap: true, // 可选，必须配合 nodeSize
      strictRadial: false, // 可选
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "辐射",
    radial: {
      type: "radial",
      linkDistance: 1000, // 可选，边长
      maxIteration: 1000, // 可选
      // focusNode: '70640', // 可选
      unitRadius: 300, // 可选
      preventOverlap: false, // 可选，必须配合 nodeSize
      nodeSize: 50, // 可选
      strictRadial: false, // 可选
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "环形",
    circular: {
      type: "circular",
      radius: nodes.length * 10 + 100,
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "树形",
    dagre: {
      type: "dagre",
      rankdir: "TB",
      nodesep: 25,
      ranksep: 30,
      nodeSize: 50,
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "网格",
    grid: {
      // center: [0, 0],
      type: "grid",
      begin: [0, 0],
      nodeSize: 150,
      preventOverlap: true,
      preventOverlapPadding: 600,
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "弹力",
    force: {
      type: "force",
      linkDistance: 150,
      nodeStrength: 100,
      edgeStrength: 1,
      preventOverlap: true,
      nodeSize: 600,
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
  };

  return layoutMap;
};
