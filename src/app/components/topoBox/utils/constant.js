export const layoutOptions = [
  {
    value: "dagre",
    label: "树形",
    icon: "#icon-a-ziyuan2",
  },
  {
    value: "radial",
    label: "辐射",
    icon: "#icon-fushe1",
  },
  {
    value: "grid",
    label: "网格",
    icon: "#icon-bujufangshi-wangge1",
  },
  {
    value: "circular",
    label: "环形",
    icon: "#icon-bujufangshi-huanxing1",
  },
  {
    value: "concentric",
    label: "同心圆",
    icon: "#icon-bujufangshi-tongxinyuan1",
  },
];

export const getLayoutMap = (params = {}) => {
  const { nodes = [] } = params;

  const layoutMap = {
    // label: "同心圆",
    concentric: {
      type: "concentric",
      nodeSize: 100, // 可选
      sortBy: "x",
      preventOverlap: true, // 可选，必须配合 nodeSize
      strictRadial: false, // 可选
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "辐射",
    radial: {
      type: "radial",
      nodeSize: 600,
      preventOverlap: true, // 可选，必须配合 nodeSize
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

export const nodeLabelOptions = [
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
