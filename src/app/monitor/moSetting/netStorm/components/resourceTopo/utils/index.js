import { TOPO_EDGE, TOPO_NODE } from "@/app/components/topoBox/utils/constant";
import { list2Map, getArray } from "@/utils/index";

const isIndexInResourcePortList = ({ index, resource }) => {
  return resource.portList.some((port) => port.portIndex === index);
};

export const edgesToG6 = ({ edges, nodes }) => {
  return edges.map((edge) => {
    edge.source = String(edge.fromId);
    edge.target = String(edge.toId);
    edge.label = "";
    edge.type = TOPO_EDGE;

    let resourceIdMap = list2Map({ list: getArray(nodes), key: "resourceId" });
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
      edge.ifShowQuestMark = !ifHasFromIndex && !ifHasToIndex;
    }

    resourceIdMap = null;

    return edge;
  });
};

// 获取默认起始点（基于视图中心）
const getDefaultStartPoint = ({ refTopo }) => {
  const { graph } = refTopo.G6UtilIns;
  // 获取当前视图中心点坐标
  const center = graph.getViewPortCenterPoint();
  // 将视图中心点转换为画布坐标系
  const graphCenter = graph.getCanvasByPoint(center.x, center.y);

  // 初始化节点布局起始点坐标（基于视图中心调整）
  const defautlStartPoint = {
    x: center.x - graphCenter.x, // 水平方向起始坐标
    y: center.y - graphCenter.y, // 垂直方向起始坐标
  };

  return defautlStartPoint;
};

// 获取当前视图中所有节点的右上角坐标
const getCurrentRightTopPoint = ({ refTopo }) => {
  const { graph } = refTopo.G6UtilIns;
  // 收集x,y坐标
  const xList = [];
  const yList = [];

  let rightTopPoint = null;
  // 收集所有现有节点的坐标，用于避免重叠
  const nodes = graph.getNodes();

  nodes.map((item) => {
    const model = item.getModel();

    if ([model.x, model.y].every((item) => !isNaN(item))) {
      xList.push(model.x);
      yList.push(model.y);
    }
  });

  // 当存在现有节点时，调整起始点到最右上方节点的右侧
  if (xList.length > 0 && yList.length > 0) {
    rightTopPoint = {
      x: Math.max(...xList),
      y: Math.min(...yList),
    };
  }

  return rightTopPoint;
};

export const getNodeId = ({ node }) => {
  return String(node.resourceId);
};

export const addXAndY = ({ nodes, refTopo }) => {
  let startPoint = getCurrentRightTopPoint({ refTopo });

  if (!startPoint) {
    startPoint = getDefaultStartPoint({ refTopo });
  }

  // 计算网格布局行列数，基于选中节点数量的平方根向上取整
  const rectSize = Math.ceil(Math.sqrt(nodes.length));

  return nodes.map((node, index) => {
    // 计算当前节点在网格中的行列位置
    const row = Math.floor(index / rectSize); // 当前行号（从0开始）
    const col = (index % rectSize) + 1; // 当前列号（从1开始）

    node.x = startPoint.x + 125 * col;
    node.y = startPoint.y + 100 * row;

    return node;
  });
};

export const nodesToG6 = ({ nodes, vm }) => {
  return nodes.map((node) => {
    node.type = TOPO_NODE;
    node.metaClass = node.resourceClass;
    node.img = vm.__getResourceIcon(node);
    node.id = getNodeId({ node });
    node.label = [...new Set([node.resourceLabel, node.resourceIp])].join("\n");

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
      strictRadial: true, // 可选
      unitRadius: 200,
      maxPreventOverlapIteration: 1200,
      workerEnabled: true,
      workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
    },
    // label: "环形",
    circular: {
      type: "circular",
      radius: nodes.length * 30 + 100,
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
  const layoutMap = getLayoutMap({ nodes: topoBox.resourceList });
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
