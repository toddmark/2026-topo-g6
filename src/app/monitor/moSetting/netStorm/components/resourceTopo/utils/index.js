import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";

export const edgesToG6 = ({ edges }) => {
  return edges.map((edge) => {
    edge.source = edge.fromIp == null ? `${edge.fromId}` : edge.fromIp; // 优先使用fromIp，fromId兜底
    edge.target = edge.toIp == null ? `${edge.toId}` : edge.toIp; // 优先使用toIp，toId兜底
    edge.label = "";

    return edge;
  });
};

export const getNodeId = ({ node }) => {
  return node.resourceIp == null ? `${node.resourceId}` : node.resourceIp;
};

export const nodesToG6 = ({ nodes, vm }) => {
  return nodes.map((node) => {
    node.type = TOPO_NODE;
    node.metaClass = node.resourceClass;
    node.img = vm.__getResourceIcon(node);
    node.id = getNodeId({ node });
    node.label = node.resourceIp || node.resourceLabel; // 使用ip作为label

    return node;
  });
};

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

// 排列方式
export const changeArrangementMode = ({ topoBox, params }) => {
  const { topo } = topoBox.$refs;
  const { graph } = topo.G6UtilIns;
  const layoutMap = getLayoutMap({ nodes: topoBox.nodes });
  const { layoutType } = params;
  const layoutConfig = layoutMap[layoutType];

  graph.updateLayout(layoutConfig);

  // 监听动画完成的事件
  const afteranimateHandler = () => {
    graph.off("afteranimate", afteranimateHandler);
    graph.fitView(20, false, true);
  };

  graph.on("afteranimate", afteranimateHandler);
};
