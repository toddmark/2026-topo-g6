import { TOPO_EDGE, TOPO_NODE } from "@/app/components/topoBox/utils/constant";
import { list2Map } from "@/utils/index";

const isIndexInResourcePortList = ({ index, resource }) => {
  return resource.portList.some((port) => port.portIndex === index);
};

export const edgesToG6 = ({ edges, nodes }) => {
  return edges.map((edge) => {
    edge.source = String(edge.fromId);
    edge.target = String(edge.toId);
    edge.label = "";
    edge.type = TOPO_EDGE;

    let resourceIdMap = list2Map({ list: nodes, key: "resourceId" });
    const fromResource = resourceIdMap.get(edge.fromId);
    const toResource = resourceIdMap.get(edge.toId);

    if (fromResource && toResource) {
      const { fromIndex, toIndex } = edge;
      const ifHasFromIndex = isIndexInResourcePortList({
        index: fromIndex,
        resource: fromResource,
      });
      const ifHasToIndex = isIndexInResourcePortList({
        index: toIndex,
        resource: toResource,
      });

      // 如果两端资源都不存在对应的端口，那么打问号
      if (!ifHasFromIndex && !ifHasToIndex) {
        edge.ifShowQuestMark = true;
      }
    }

    resourceIdMap = null;

    return edge;
  });
};

export const getNodeId = ({ node }) => {
  return String(node.resourceId);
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
