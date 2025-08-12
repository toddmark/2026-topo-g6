export const getDownLinkConfig = () => {
  const defaultDownLinkConfig = {
    visible: false,
    loading: false,
    topoData: null,
    model: null,
    timeStamp: null,
    labelColor: "",
    backgroundSet: null,
  };

  return defaultDownLinkConfig;
};

export const getDefaultLinkDialog = (self) => {
  const defaultLinkDialog = {
    visible: false,
    list: [],
  };

  return defaultLinkDialog;
};

export const getLinkTableConfig = () => {
  const linkTableConfig = {
    selectMode: "multi",
    tableHeight: 600,
    columns: [
      { name: "fromIp", label: "起始IP", width: 120 },
      {
        name: "fromPortName",
        label: "起始端口名称",
        width: 270,
      },
      { name: "toIp", label: "终点IP", width: 120 },
    ],
  };
  return linkTableConfig;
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

export const getDefaultCreateLinkDialog = (params = {}) => {
  return { visible: false };
};

export const EDGE_RIGHT_MENU = [
  { id: 1, label: "当前告警", checked: true },
  { id: 2, label: "性能详情", checked: true },
  { id: 3, label: "资源详情", checked: true },
  { id: 4, label: "删除资源", checked: true },
];
export const deletePermission = (mainTopo, model = {resourceClass: 'switch'}) => {
  return mainTopo.$store.getters.permissions.includes(`cmdb:resource:${model.resourceClass}:del`);
};
