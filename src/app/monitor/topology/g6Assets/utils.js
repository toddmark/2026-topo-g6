import {
  linkLabelOptions,
  topoNodeData,
  floatBg,
  arrowOptions,
} from "../constant";
import G6 from "@antv/g6";
import EdgeTool from "../g6Class/edge.c";

// 节点对象到表结构
const nodesToServer = (g6NodesData) => {
  const result = [];
  g6NodesData.forEach((item) => {
    const { x, y, width, height, img, label, type, id } = item.getModel();
    if (type === "topo-node-terminal") {
      return;
    }

    // 过滤悬浮背景节点
    if (id?.includes(floatBg)) {
      return;
    }

    let tempItem = {
      ...item.getModel(),
    };

    if (tempItem.config === undefined) {
      tempItem.config = {};
    } else {
      // 风暴状态是实时的，所以不能存储
      if (tempItem.config.stormActive) {
        delete tempItem.config.stormActive;
      }
    }

    if (id?.includes("temp")) {
      tempItem.tempId = tempItem.id;
      delete tempItem.id;
    } else {
      tempItem = { ...tempItem, id };
    }

    if (tempItem.type.includes("topo-node")) {
      tempItem.config.nodeType = tempItem.type;
      tempItem.type = "node";
    } else {
      tempItem.type = "";
    }

    if (tempItem.config.isVirtualNode) {
      tempItem.type = "virtualNode";
    }

    if (tempItem.comboId) {
      if (tempItem.comboId.includes("temp")) {
        tempItem.tempParentId = tempItem.comboId;
      } else {
        tempItem.parentId = parseInt(tempItem.comboId);
      }
    } else if (tempItem.comboId === undefined || tempItem.comboId === null) {
      tempItem.parentId = 0;
    }

    result.push(tempItem);
  });
  return result;
};

// 找到浮动节点对象
const getFloatImgModels = (args = {}) => {
  const { nodes } = args;
  const floatImgNodes = nodes.reduce((models, node) => {
    const model = node.getModel();
    const { id } = model;

    if (isFloatImgById(id)) {
      models.push(model);
    }

    return models;
  }, []);

  return floatImgNodes;
};

// 找到浮动节点对象
const getFloatImgModelsMap = (args = {}) => {
  const { nodes } = args;
  const floatImgNodes = nodes.reduce((map, node) => {
    const model = node.getModel();
    const { id } = model;

    if (isFloatImgById(id)) {
      map.set(id, model);
    }

    return map;
  }, new Map());

  return floatImgNodes;
};

// 表结构到节点对象
const nodesToG6 = (serverNodesData, options) => {
  const result = [];
  const allX = [];
  const allY = [];
  serverNodesData.forEach((item) => {
    const { x, y, width, height, img, label, id, config, type } = item;
    if (type === "group") {
      // combos 类型需要另外处理
      return;
    }
    if (x) {
      allX.push(x);
    }
    if (y) {
      allY.push(y);
    }
    if (!config) {
      item.config = topoNodeData.config;
    }
    let node = {
      ...topoNodeData,
      ...item,
      id: id.toString(),
      label: label || "",
    };

    if (["node", "virtualNode"].includes(item.type)) {
      if (config && config.nodeType) {
        node.type = config.nodeType;
      } else {
        node.type = "topo-node";
      }
    }

    node.img = img || topoNodeData.img;
    node.originImg = node.img;

    if (node.parentId) {
      node.comboId = node.parentId.toString();
    }

    // !http://192.168.7.24:8585/browse/NMS2-4412
    // if (options) {
    //   if (options.theme) {
    //     if (node?.style?.text?.color) {
    //       if (options.theme === 'dark' && node.style.text.color === '#000000') {
    //         node.style.text.color = '#ffffff';
    //       }
    //       if (options.theme === 'light' && node.style.text.color === '#ffffff') {
    //         node.style.text.color = '#000000';
    //       }
    //     }

    //   }
    // }
    result.push(node);
  });

  // 处理同步数据中，没有 x y 的情况。暂定没有位置信息的节点，统一放置在左下角，水平对齐
  let nodesWithoutPos = result.filter(
    (item) => item.x === null || item.y === null
  );
  if (nodesWithoutPos.length > 0) {
    const minX = Math.min(...allX);
    const minY = Math.min(...allY);
    const rectSize = Math.ceil(Math.sqrt(nodesWithoutPos.length));

    nodesWithoutPos.forEach((item, index) => {
      const row = Math.floor(index / rectSize);
      const col = (index % rectSize) + 1;
      // item.x = 125 * col + minX;
      // item.y = 100 * row + minY;
      item.syncNode = true;
      // item.width = item.width === null ? 50 : item.width;
      // item.height = item.height === null ? 50 : item.height;
    });
    nodesWithoutPos = calculateNodePositions(
      nodesWithoutPos,
      serverNodesData.filter((item) => item.x),
      {
        startX: minX,
        startY: minY,
        spacing: 80,
        nodeSize: 80,
        rowHeight: 80,
      }
    );
  }

  return result;
};
/**
 * 计算新节点的位置，确保从左到右排列，每行最多10个节点，且不与现有节点重叠
 * @param {Array} newNodes 要添加的新节点数据数组（至少包含id属性）
 * @param {Object} options 布局选项
 * @param {number} options.startX 起始X坐标
 * @param {number} options.startY 起始Y坐标
 * @param {number} options.spacing 节点之间的水平间距
 * @param {number} options.nodeSize 节点大小（用于碰撞检测）
 * @param {number} options.rowHeight 行高（换行时的垂直距离）
 * @param {number} options.maxNodesPerRow 每行最多节点数，默认为10
 * @returns {Array} 带有计算后x,y坐标的节点数组
 */
function calculateNodePositions(newNodes, existingNodes, options = {}) {
  // 默认配置
  const {
    startX = 50,
    startY = 100,
    spacing = 80,
    nodeSize = 40,
    rowHeight = 100,
    maxNodesPerRow = 10, // 新增：每行最多节点数，默认为10
  } = options;

  // 获取所有已有节点的位置信息
  // const existingNodes = graph.getAllNodes().map((node) => node.getModel());

  // 存储所有节点（包括现有和将要添加的）的位置，用于冲突检测
  const allNodePositions = [
    ...existingNodes.map((node) => ({ x: node.x, y: node.y })),
  ];

  // 当前行的节点计数和当前行号
  let nodesInCurrentRow = 0;
  let currentRow = 0;

  // 计算每个新节点的位置
  return newNodes.map((node) => {
    // 检查是否需要换行（达到每行最大节点数）
    if (nodesInCurrentRow >= maxNodesPerRow) {
      currentRow++;
      nodesInCurrentRow = 0;
    }

    // 计算初始位置：根据当前行和列
    let x = startX + nodesInCurrentRow * spacing;
    let y = startY + currentRow * rowHeight;

    // 检查位置是否冲突，若冲突则调整
    let conflict = checkPositionConflict(x, y, allNodePositions, nodeSize);

    // 如果有冲突，尝试在当前行寻找下一个可用位置
    let offset = 1;
    while (conflict) {
      // 计算偏移位置
      let newX = startX + (nodesInCurrentRow + offset) * spacing;
      let newY = y; // 先在当前行尝试

      // 检查偏移位置是否超出当前行最大节点数限制
      if (nodesInCurrentRow + offset >= maxNodesPerRow) {
        // 超出当前行限制，换行
        newY = startY + (currentRow + 1) * rowHeight;
        newX = startX; // 新行的第一个位置
      }

      // 再次检查冲突
      conflict = checkPositionConflict(newX, newY, allNodePositions, nodeSize);

      if (!conflict) {
        // 找到可用位置，更新坐标
        x = newX;
        y = newY;

        // 如果换行了，更新行号和计数器
        if (nodesInCurrentRow + offset >= maxNodesPerRow) {
          currentRow++;
          nodesInCurrentRow = 0;
        }
      } else {
        offset++;
      }

      // 防止无限循环（实际应用中可根据需要调整）
      if (offset > 20) {
        console.warn("难以找到合适的位置，可能节点过于密集");
        break;
      }
    }

    // 更新当前行计数
    nodesInCurrentRow++;

    // 将计算好的位置添加到位置列表中，用于后续节点的冲突检测
    allNodePositions.push({ x, y });
    node.x = x;
    node.y = y;

    // 返回带有位置信息的节点
    return {
      ...node,
      x,
      y,
    };
  });
}

/**
 * 检查指定位置是否与现有节点位置冲突
 * @param {number} x 检查的X坐标
 * @param {number} y 检查的Y坐标
 * @param {Array} nodePositions 现有节点位置数组
 * @param {number} nodeSize 节点大小
 * @returns {boolean} 是否存在冲突
 */
function checkPositionConflict(x, y, nodePositions, nodeSize) {
  const threshold = nodeSize / 2 + 5; // 冲突阈值（节点半径+额外间距）

  return nodePositions.some((pos) => {
    // 计算欧几里得距离
    const distance = Math.sqrt(Math.pow(pos.x - x, 2) + Math.pow(pos.y - y, 2));
    // 距离小于阈值则认为冲突
    return distance < threshold;
  });
}

// 链路对象到表结构
const edgesToServer = (g6EdgesData, clearId = true) => {
  const result = [];
  g6EdgesData.forEach((item) => {
    const { id, source, target, type, style, config } = item.getModel();
    /* 绘制而不保存的链路, 这玩意需要统一控制
      1. type === "topo-edge-terminal":  ip定位产生的终端链路
      2. config?.notSave: 数据库中间件产生的虚拟关系线
    */
    if (type === "topo-edge-terminal" || config?.notSave) {
      return;
    }

    if (!source || !target) {
      return;
    }

    let tempLine = {
      ...item.getModel(),
    };
    // source
    if (!isNaN(parseInt(source))) {
      tempLine.fromId = Number(source);
    } else if (source?.includes("temp")) {
      // 新建的节点还未入库
      tempLine.tempFromId = source;
      if (clearId) {
        delete tempLine.fromId;
      }
    }

    // target
    if (!isNaN(parseInt(target))) {
      tempLine.toId = Number(target);
    } else if (target?.includes("temp")) {
      // 新建的节点还未入库
      tempLine.tempToId = target;
      if (clearId) {
        delete tempLine.toId;
      }
    }

    // id
    if (!isNaN(parseInt(id))) {
      tempLine = {
        ...tempLine,
        id: parseInt(id),
      };
    } else {
      if (clearId) {
        delete tempLine.id;
      }
    }

    if (style && !config.disableLineDash) {
      if (style.lineDash instanceof Array) {
        style.lineDash = style.lineDash[0] || 1;
      } else {
        if (style.lineDash !== 1) {
          style.lineDash = style.lineDash;
        } else {
          style.lineDash = 1;
        }
      }
    }

    if (!tempLine.shape) {
      tempLine.shape = type;
    }

    if (type === "topo-quadratic") {
      tempLine.shape = "topo-quadratic";
    }

    if (!tempLine.config) {
      tempLine.config = {};
    } else {
      if (tempLine.config.stormActive) {
        delete tempLine.config.stormActive;
      }
    }

    if (tempLine.controlPoints?.length >= 0) {
      tempLine.config.controlPoints = tempLine.controlPoints;
    }
    // config.curveOffset  要保持数值类型，不能给范围
    // if (tempLine.curveOffset != null) {
    //   tempLine.config.curveOffset = tempLine.curveOffset;
    // }

    result.push(tempLine);
  });
  return result;
};

// 表结构到链路对象
const edgesToG6 = (serverEdgesData, topoConfig, graph, options) => {
  let AlarmLevel = {};
  if (options) {
    AlarmLevel = options.AlarmLevel;
  }

  const result = [];
  serverEdgesData.forEach((item) => {
    let {
      shape,
      label,
      config,
      style,
      id,
      fromId,
      toId,
      fromResourceId,
      toResourceId,
      tempFromId,
      tempToId,
      type,
      source,
      target,
    } = item;

    let tempId = "";

    if (id === undefined) {
      tempId = `temp_${(Math.random() + 1)
        .toString(36)
        .substring(7)}_${new Date().getSeconds()}`;
    } else {
      // !如果编辑未保存的临时节点，那么不修改id
      if (id.toString().includes("temp")) {
        tempId = id;
      } else {
        tempId = `${
          id.toString().includes("edge") ? id : (id || resourceId) + "-edge"
        }`;
      }
    }

    let resultLabel = "";
    if (config && config.resourceInfo) {
      // 物理链路
      resultLabel = formatEdgeLabel(item);
    } else {
      // 示意链路
      resultLabel = config?.labelName;
    }

    label = resultLabel;

    const edgeType = {
      line: "topo-line",
      quadratic: "topo-quadratic",
      polyline: "topo-polyline",
      cubic: "topo-cubic",
      arc: "topo-arc",
    };
    let edgeSource =
      fromId?.toString() ||
      fromResourceId?.toString() ||
      tempFromId?.toString() ||
      source;
    let edgeTarget =
      toId?.toString() ||
      toResourceId?.toString() ||
      tempToId?.toString() ||
      target;
    if (typeof id == "string" && id.includes("temp")) {
      // 临时边，有可能两个节点也是临时的
      edgeSource =
        source ||
        fromId?.toString() ||
        fromResourceId?.toString() ||
        tempFromId?.toString();
      edgeTarget =
        target ||
        toId?.toString() ||
        toResourceId?.toString() ||
        tempToId?.toString();
    }

    let textColorFill = style?.text?.color || topoConfig.lineTextColor;
    if (!style?.text?.color) {
      if (!style) {
        style = {};
      }
      style.text = { color: topoConfig.lineTextColor };
    }
    if (options.mode === "widget") {
      textColorFill = options.theme === "dark" ? "#ffffff" : "#000000";
    }
    let edge = {
      ...item,
      id: tempId,
      type: edgeType[shape] || shape || "topo-line", // *此写法是为了兼容老数据，一般情况下只会获取 shape
      label,
      source: edgeSource,
      target: edgeTarget,
      style: {
        ...style,
        lineWidth: style?.lineWidth || 2,
        lineDash: style?.lineDash === 1 ? 1 : [style?.lineDash],
        stroke: "#5dbc50",
      },
      labelCfg: {
        refY: 0,
        style: {
          fill: textColorFill,
          fontSize: config?.fontSize || 12,
        },
      },
    };

    if (!edge.config) {
      edge.config = {};
    }

    if (config && config.disableLineDash) {
      edge.style.lineDash = edge.style.lineDash[0];
    }

    if (EdgeTool.isBlockLink(edge)) {
      edge.config.disableLineDash = true;
    } else {
    }

    // label 为空就不会渲染，需要所有的label 必须渲染的处理
    // if (!label) {
    //   edge.label = " ";
    // }
    if (edge.config?.isVirtualEdge) {
      if (edge.showLabel) {
        edge.config.linkLabelType = [linkLabelOptions[0].value];
      } else {
        edge.config = {
          ...edge.config,
          linkLabelType: [],
        };
      }
    } else {
      if (edge.config?.linkLabelType) {
        // console.log('!!',);
      } else {
        edge.config = {
          ...edge.config,
          linkLabelType: [],
        };
      }
    }

    if (edge.config?.controlPoints) {
      edge.controlPoints = edge.config.controlPoints;
    }

    if (edge.type !== "topo-polyline") {
      edge.controlPoints = [];
      if (edge.config) {
        edge.config.controlPoints = [];
      }
    }
    if (edge.config?.curveOffset) {
      // config 用来存储的， 另一个用来绘制的，总感觉怪怪的
      edge.curveOffset = edge.config?.curveOffset;
    }

    edge.label = formatEdgeLabel(edge);

    if (edge.labelCfg) {
      let length = edge.config?.linkLabelType?.length;
      if (edge.config?.linkLabelType.includes("port")) {
        length -= 1;
      }
      edge.labelCfg.refY = length * 7 || 0;

      if (edge.config.isVirtualEdge) {
        // 非常诡异，原因未知的高度偏离，所以特殊处理
        // http://192.168.7.24:8585/browse/NMS2-7050
        const fontSize = edge.labelCfg?.style?.fontSize || 12;
        edge.labelCfg.refY = fontSize;
      }
    } else {
      edge.labelCfg = {
        refY: 0,
      };
    }

    if (edge.type === "topo-polyline") {
      // 折线
      edge.style.startArrow = false;
      edge.style.endArrow = false;
    } else {
      if (edge.config?.arrow) {
        // console.log("🚀 ~ edgesToG6 ~ edge.config?.arrow:", edge.config?.arrow)
        // 箭头类型

        const arrowType = arrowOptions.map((item) => item.img);
        const isAll = edge.config.arrow === "left-right";
        const start = edge.config.arrow === "left";
        const end = edge.config.arrow === "right";

        const result = formatEdgeColor(edge, { AlarmLevel });
        const currentNodes = graph?.getNodes();

        if (isAll || start) {
          // !由于此处使用了 graph.findById，意味着只能是拓扑图加载后的更新操作
          let fromNode = graph?.findById(edge.source.toString());
          if (!fromNode && currentNodes) {
            fromNode = currentNodes.filter(
              (item) =>
                item.getModel().resourceId?.toString() ===
                edge.source?.toString()
            )[0];
          }
          let width =
            topoConfig.nodeStyle === "card"
              ? topoConfig.nodeSize * 2
              : topoConfig.nodeSize;

          if (fromNode) {
            // 拓扑图存在，更新的逻辑
            const model = fromNode.getModel();
            width = model.width || width;
            if (model.type === "topo-node-card") {
              width = width;
            } else {
              width = Math.round(width / 2);
            }

            edge.style.startArrow = {
              path: G6.Arrow.vee(10, 10, width),
              fill: result.stroke,
              stroke: result.stroke,
              lineDash: [0],
              d: width,
            };
          } else {
            // 拓扑图不存在，初始化的逻辑
            edge.style.startArrow = {
              path: G6.Arrow.vee(10, 10, width / 2),
              fill: result.stroke,
              stroke: result.stroke,
              lineDash: [0],
              d: width / 2,
            };
          }
        } else {
          // !注意不要尝试使用 false 关闭箭头，会导致仅存在单向箭头的偏移场景出现，g6 demo使用简单，并不会表现此类问题
          edge.style.startArrow = {
            path: G6.Arrow.vee(10, 10, 25),
            fill: result.stroke,
            stroke: result.stroke,
            d: 1, // do not use 0, there is a strange render bug.
            opacity: 0,
          };
        }

        if (isAll || end) {
          let toNode = graph?.findById(edge.target.toString());
          if (!toNode && currentNodes) {
            toNode = currentNodes.filter(
              (item) =>
                item.getModel().resourceId?.toString() ===
                edge.target?.toString()
            )[0];
          }
          let width =
            topoConfig.nodeStyle === "card"
              ? topoConfig.nodeSize * 2
              : topoConfig.nodeSize;
          if (toNode) {
            // 拓扑图存在，更新的逻辑
            const model = toNode.getModel();
            width = model.width || width;
            if (model.type === "topo-node-card") {
              width = width;
            } else {
              width = Math.round(width / 2);
            }

            edge.style.endArrow = {
              path: G6.Arrow.vee(10, 10, width),
              fill: result.stroke,
              stroke: result.stroke,
              lineDash: [0],
              d: width,
            };
          } else {
            // 拓扑图不存在，初始化的逻辑
            edge.style.endArrow = {
              path: G6.Arrow.vee(10, 10, width / 2),
              fill: result.stroke,
              stroke: result.stroke,
              lineDash: [0],
              d: width / 2,
            };
          }
        } else {
          // !注意不要尝试使用 false 关闭箭头，会导致仅存在单向箭头的偏移场景出现，g6 demo使用简单，并不会表现此类问题
          edge.style.endArrow = {
            path: G6.Arrow.vee(10, 10, 25),
            fill: result.stroke,
            stroke: result.stroke,
            d: 1, // do not use 0, there is a strange render bug.
            opacity: 0,
          };
        }
      }
    }

    // 字段同步逻辑
    if (edge.config?.resourceInfo?.monitorState) {
      edge.monitorState = edge.config?.resourceInfo?.monitorState;
    }

    if (edge.config.needSwapPort) {
      const target = edge.target;
      edge.target = edge.source;
      edge.source = target;
      if (edge.config?.arrow) {
        if (edge.config.arrow === "left") {
          edge.config.arrow = "right";
        } else if (edge.config.arrow === "right") {
          edge.config.arrow = "left";
        }
      }
    }
    result.push(edge);
  });
  return result;
};

const getAlignType = (type, nodeItems) => {
  const yAxis = ["verticalAvg"];
  let sortableX = [];
  let sortableY = [];
  if (yAxis.includes(type)) {
    sortableY = nodeItems.sort((a, b) => {
      return a.getModel().y - b.getModel().y;
    });
  } else {
    sortableX = nodeItems.sort((a, b) => {
      return a.getModel().x - b.getModel().x;
    });
  }

  let nodes = nodeItems.map((item) => item.getModel());
  const allX = nodes.map((item) => item.x).filter((item) => item !== null);
  const { allMinX, allMaxX, allMinY, allMaxY } = nodeItems.reduce(
    (acc, cur) => {
      const itemBox = cur.getBBox();
      acc.allMinX.push(itemBox.minX);
      acc.allMaxX.push(itemBox.maxX);
      acc.allMinY.push(itemBox.minY);
      acc.allMaxY.push(itemBox.maxY);
      return acc;
    },
    { allMinX: [], allMaxX: [], allMinY: [], allMaxY: [] }
  );

  const allY = nodes.map((item) => item.y).filter((item) => item !== null);
  const minX = Math.min(...allMinX);
  const maxX = Math.max(...allMaxX);
  const minY = Math.min(...allMinY);
  const maxY = Math.max(...allMaxY);
  const centerItem = nodeItems[0].getBBox();
  const { centerX, centerY } = centerItem;
  const result = [];
  switch (type) {
    case "left":
      nodeItems.forEach((item) => {
        result.push({
          node: item,
          model: { ...item.getModel(), x: Math.round(minX) },
        });
      });
      break;
    case "right":
      nodeItems.forEach((item) => {
        const itemBox = item.getBBox();
        result.push({
          node: item,
          model: { ...item.getModel(), x: Math.round(maxX - itemBox.width) },
        });
      });
      break;
    case "centerHorizontal":
      nodeItems.forEach((item) => {
        const itemBox = item.getBBox();
        result.push({
          node: item,
          model: { ...item.getModel(), x: centerX - itemBox.width / 2 },
        });
      });
      break;
    case "verticalCenter":
      nodeItems.forEach((item) => {
        const itemBox = item.getBBox();
        result.push({
          node: item,
          model: { ...item.getModel(), y: centerY - itemBox.height / 2 },
        });
      });
      break;
    case "top":
      nodeItems.forEach((item) => {
        result.push({
          node: item,
          model: { ...item.getModel(), y: Math.round(minY) },
        });
      });
      break;
    case "bottom":
      nodeItems.forEach((item) => {
        const itemBox = item.getBBox();
        result.push({
          node: item,
          model: { ...item.getModel(), y: Math.round(maxY - itemBox.height) },
        });
      });
      break;
    case "horizontalAvg":
      const startX = sortableX[0].getBBox().x;
      const avgX = (sortableX.at(-1).getBBox().x - startX) / (nodes.length - 1);
      sortableX.forEach((item, index) => {
        const offX = startX + index * avgX;
        result.push({ node: item, model: { ...item.getModel(), x: offX } });
      });
      break;
    case "verticalAvg":
      const startY = sortableY[0].getBBox().y;
      const avgY = (sortableY.at(-1).getBBox().y - startY) / (nodes.length - 1);
      sortableY.forEach((item, index) => {
        const offY = startY + index * avgY;
        result.push({ node: item, model: { ...item.getModel(), y: offY } });
      });
      break;

    default:
      break;
  }
  return result;
};

const combosToServer = (g6CombosData) => {
  const result = [];
  g6CombosData.forEach((item) => {
    const { config, x, y, width, height, img, label, type, id } =
      item.getModel();
    let tempItem = {
      ...item.getModel(),
      x: parseInt(x),
      y: parseInt(y),
    };

    if (id.includes("temp")) {
      tempItem.tempId = tempItem.id;
      delete tempItem.id;
    } else {
      tempItem = { ...tempItem, id };
    }

    if (type === "topo-combo") {
      tempItem.type = "group";
    }

    if (tempItem.collapsedSubstituteIcon) {
      tempItem.style.collapsedSubstituteIcon = tempItem.collapsedSubstituteIcon;
    }

    const collapsed = tempItem.collapsed ? true : false;
    if (tempItem.config && typeof tempItem.config === "object") {
      tempItem.config.collapsed = collapsed;
    } else {
      tempItem.config = {
        collapsed: collapsed,
      };
    }

    if (!tempItem.img) {
      tempItem.img = "topology_group_default";
    }

    if (tempItem.parentId) {
      if (tempItem.parentId.includes("temp")) {
        tempItem.tempParentId = tempItem.parentId;
        delete tempItem.parentId;
      } else {
        tempItem.parentId = parseInt(tempItem.parentId);
      }
    } else if (tempItem.parentId === undefined || tempItem.parentId === null) {
      tempItem.parentId = 0;
    }

    result.push(tempItem);
  });

  return result;
};

const combosToG6 = (serverCombosData, topoConfig) => {
  const result = [];
  serverCombosData.forEach((item) => {
    if (item.type !== "group") {
      return;
    }
    const { id, collapsed, config, showLabel, x, y, style } = item;

    let combo = {
      ...item,
      // keycode
      id: id.toString(),
      labelCfg: {
        style: {
          fill: style.labelColor || topoConfig.labelColor,
        },
      },
    };

    if (combo.type === "group") {
      combo.type = "topo-combo";
    }
    if (combo.style.collapsedSubstituteIcon) {
      combo.collapsedSubstituteIcon = combo.style.collapsedSubstituteIcon;
    }
    if (config) {
      combo.collapsed = config.collapsed ? true : false;
    }

    if (combo.parentId) {
      combo.parentId = combo.parentId.toString();
    }

    if (!combo.config.labelPos) {
      combo.config.labelPos = "outer";
    }

    if (!combo.config.labelDir) {
      combo.config.labelDir = "mid-bottom";
    }

    // 非常重要的偏移修复，不要乱动！
    // !需求变更

    // http://192.168.7.24:8585/browse/NMS2-720
    // if (combo.parentId === 0) {
    //   const parentIds = serverCombosData.filter(item => item.type === 'group')
    //     .map(item => item.parentId);
    //   // 有子元素的分组，才需要修正偏移
    //   if (parentIds.includes(Number(combo.id))) {
    //     console.log('!!!', combo.id, serverCombosData.map(item => item.parentId));
    //     combo.x += 15;
    //     combo.y -= 60;
    //   }
    // }

    result.push(combo);
  });

  return result;
};

const executeAnimation = (node, graph, focus = true) => {
  graph.get("canvas").set("localRefresh", false);
  // graph.stopAnimate();
  let targetImg = node.get("group").findAll(() => true);
  const { type } = node.getModel();

  // normal style

  const canvasDom = graph.getContainer().getElementsByTagName("canvas")[0];
  if (focus) {
    graph.stopAnimate();
    if (canvasDom) {
      canvasDom.style.pointerEvents = "none";
    }
    graph.focusItem(node, true, {
      easing: "easeCubic",
      duration: 200,
    });
  }

  if (type === "topo-node") {
    const hideItems = [];
    targetImg.forEach((item) => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get("name");

      // 不响应动画
      if (
        [
          "alarm-marker-shape",
          "alarm-text-shape",
          "performance-circle-shape",
          "breath-circle-shape",
          "rm-device-node-image-shape",
        ].includes(name)
      ) {
        item.hide();
        hideItems.push(item);
        return;
      }

      if (name.includes("node-text-shape") || name === "link-ip-shape") {
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 10,
              y: y + diff / 2,
              fontSize: fontSize + diff / 8,
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
          }
        );
      } else {
        const sizeRatio = width / height;
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 2,
              y: y - diff / 2,
              width: width + diff,
              height: height + diff / sizeRatio,
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
            callback: () => {
              hideItems.forEach((item) => {
                item.show();
              });
            },
          }
        );
      }
    });
  } else if (type === "topo-node-card") {
    const hideItems = [];
    targetImg.forEach((item) => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get("name");

      // 不响应动画
      if (
        [
          // 'card-node-image-shape',
          "card-alarm-marker-shape",
          "card-alarm-text-shape",
          "card-breath-circle-shape",
          "rm-device-node-image-shape",
        ].includes(name)
      ) {
        item.hide();
        hideItems.push(item);
        return;
      }

      if (
        name.includes("card-node-text-rect-shape") ||
        name === "link-ip-shape"
      ) {
        // 卡片模式文字底图色块
        const textHeight = item.attr("height");

        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            const sizeRatio = width / height;
            return {
              x: x - diff / 2,
              y: y + diff / 4,
              width: parseInt(width + diff),
              height: parseInt(textHeight + (diff * 0.8) / sizeRatio),
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
          }
        );
      } else if (name.includes("card-node-text-shape-")) {
        //卡片文字
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 10,
              y: y + diff / 4,
              // fontSize: fontSize + diff / 20,
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
          }
        );
      } else {
        const sizeRatio = width / height;
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: parseInt(x - diff / 2),
              y: parseInt(y - diff / 2),
              width: parseInt(width + diff),
              height: parseInt(height + diff / sizeRatio),
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
            callback: () => {
              hideItems.forEach((item) => {
                item.show();
              });
            },
          }
        );
      }
    });
  } else if (type === "topo-node-terminal") {
    const hideItems = [];
    targetImg.forEach((item) => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get("name");

      if (name.includes("node-terminal-text-shape")) {
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 10,
              y: y + diff / 2,
              fontSize: fontSize + diff / 8,
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
          }
        );
      } else {
        const sizeRatio = width / height;
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 2,
              y: y - diff / 2,
              width: width + diff,
              height: height + diff / sizeRatio,
            };
          },
          {
            duration: 1000,
            easing: "easeCubic",
            callback: () => {
              hideItems.forEach((item) => {
                item.show();
              });
            },
          }
        );
      }
    });
  }

  setTimeout(() => {
    graph.get("canvas").set("localRefresh", true);
    canvasDom.style.pointerEvents = "";
  }, 1000);
};

const isFloatImgById = (id) => {
  if (!id) {
    return false;
  }
  return id.includes(floatBg);
};

const isTerminalNode = (model) => {
  return model.type === "topo-node-terminal";
};

const isVirtualNode = (model) => {
  return model.config?.isVirtualNode;
};

const Grid = {
  show: () => {
    const appMain = document.getElementsByClassName("app-main")[0];
    const gridDiv = document.getElementsByClassName("g6-grid-container")[0];
    const templateDiv = document.getElementsByClassName(
      "template_resize_container"
    )[0];
    if (appMain) {
      // appMain.style.background = "none";
    }
    if (templateDiv) {
      templateDiv.style.background = "none";
    }
    gridDiv.style.display = "block";
    gridDiv.style.backgroundColor = "var(--basic-bg-color)";
  },
  hide: (parent) => {
    const appMain = document.getElementsByClassName("app-main")[0];
    let gridDiv = null;
    if (parent) {
      gridDiv = parent.getElementsByClassName("g6-grid-container")[0];
    } else {
      gridDiv = document.getElementsByClassName("g6-grid-container")[0];
    }
    const templateDiv = document.getElementsByClassName(
      "template_resize_container"
    )[0];
    if (appMain) {
      appMain.style.background = "";
    }
    if (templateDiv) {
      templateDiv.style.background = "";
    }
    if (gridDiv) {
      gridDiv.style.display = "none";
    }
  },
};

const formatEdgeLabel = (edgeModel) => {
  let resultLabel = "";
  const { config } = edgeModel;
  if (!config) {
    return;
  }
  const { labelName } = config;
  if (config.isVirtualEdge) {
    // 示意链路
    if (config.linkLabelType.includes(linkLabelOptions[0].value)) {
      resultLabel = labelName;
    }
  } else {
    // 物理链路
    if (config.resourceInfo) {
      const { label, metaClass, ip, fromPortName, toPortName } =
        config.resourceInfo;
      const switchLabel = config.linkLabelType || [];

      if (switchLabel.length === 0) {
        resultLabel = "";
      }

      if (switchLabel.includes("labelName") && labelName) {
        // 链路名称
        resultLabel += labelName + "\n";
      }

      if (switchLabel.includes("label") && label) {
        // 资源名称
        resultLabel += label + "\n";
      }

      if (switchLabel.includes("port")) {
        // resultLabel += `[${fromPortName || '空'}]-[${toPortName || '空'}]\n`;
      }
    }
  }

  return resultLabel;
};

const formatEdgeColor = (edgeModel, options) => {
  let { deviceOff, style, workingState, stpStatus, maxLevel, monitorState } =
    edgeModel;
  let { AlarmLevel, alarmFilter } = options;

  let result = {
    stroke: "#5dbc50",
    lineDash: style.lineDash,
  };

  //!颜色优先级： 一端离线 = 离线状态 < 告警等级

  if (!alarmFilter) {
    alarmFilter = 1;
  }

  // 离线状态
  if (stpStatus && EdgeTool.isBlockLink(edgeModel)) {
    // 环网链路阻塞，绿色
    result.stroke = "#5dbc50";
    result.lineDash = 4;
  } else if (workingState?.toUpperCase() === "OFFLINE") {
    result.stroke = "#EC3F3F"; //red
    result.lineDash = 1;
  } else {
    // result.stroke = "#5dbc50"; // green
  }

  // 一端离线
  if (deviceOff) {
    result.stroke = "#ec3f3f";
  }

  // 告警等级
  if (
    AlarmLevel[maxLevel]?.color &&
    maxLevel >= alarmFilter &&
    monitorState !== "0"
  ) {
    result.stroke = AlarmLevel[maxLevel]?.color;
  }

  return result;
};

// combo收起时，逻辑链路颜色
const formatComboCollapsedEdgeColor = (cfg, options) => {
  let { style, attrs } = cfg;
  let { AlarmLevel, alarmFilter } = options;
  const maxLevel = attrs.maxLevel || 0;

  let result = {
    stroke: "#5dbc50",
    lineDash: style.lineDash,
  };

  if (!alarmFilter) {
    alarmFilter = 1;
  }

  // 一端离线
  if (attrs.deviceOff) {
    result.stroke = "#ec3f3f";
  }

  if (AlarmLevel[maxLevel]?.color && maxLevel >= alarmFilter) {
    result.stroke = AlarmLevel[maxLevel]?.color;
  }

  return result;
};

const getPosIndex = (target, edgeShape) => {
  let wantPos = 0;
  const shape = edgeShape;
  for (let i = 0; i <= 200; i++) {
    const indexPoint = shape.getPoint(i / 200);
    const distance = Math.sqrt(
      Math.pow(target.x - indexPoint.x, 2) +
        Math.pow(target.y - indexPoint.y, 2)
    );
    if (distance < 5) {
      wantPos = i;
    }
  }
  return wantPos;
};

const isWholeNetTopo = (name) => {
  return name === "default_topology";
};

const formatBytes = (bytes, decimals = 2) => {
  // if (!+bytes) return '0 Bytes'
  if (bytes.toString().includes("bit/s")) {
    if (bytes.toString().includes("E")) {
      bytes = bytes.replace("bit/s", "");
      const [value, unit] = bytes.split("E");
      bytes = parseFloat(value / 8) * Math.pow(10, unit);
    } else {
      bytes = parseFloat(bytes) / 8;
    }
  }

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (isNaN(i) || !isFinite(i)) {
    return "0 bit";
  }
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

let lock = false;
const renderHull = (graph, nodesIds, combosId = [], config = null) => {
  const allNodes = graph.getNodes();
  allNodes.forEach((node) => {
    const model = node.getModel();
    const { config } = model;
    node.update({
      config: {
        ...config,
        stormActive: false,
      },
    });
  });
  nodesIds.forEach((id) => {
    const node = graph.findById(id);
    const model = node.getModel();
    const { config } = model;
    if (node) {
      node.update({
        config: {
          ...config,
          stormActive: true,
        },
      });
    }
  });

  const allEdges = graph.getEdges();
  allEdges.forEach((edge) => {
    const model = edge.getModel();
    const targetNode = graph.findById(model.target);
    const sourceNode = graph.findById(model.source);
    const targetNodeModel = targetNode.getModel();
    const sourceNodeModel = sourceNode.getModel();

    if (
      targetNodeModel.config.stormActive &&
      sourceNodeModel.config.stormActive
    ) {
      edge.update({
        config: {
          ...model.config,
          stormActive: true,
        },
      });
    } else {
      edge.update({
        config: {
          ...model.config,
          stormActive: false,
        },
      });
    }
  });
};

const formatUptime = (timeStamp) => {
  let time = Number(timeStamp);
  const day = Math.floor(time / 100 / 86400);
  let str = "";
  if (day > 0) {
    str = day + "天";
  }
  const hours = Math.floor(((time / 100) % 86400) / 3600);
  if (hours > 0) {
    str += hours + "小时";
  }
  return str;
};

const getDefaultColor = () => {
  return window.localStorage.getItem("theme") === "dark"
    ? "#ffffff"
    : "#000000";
};

/**
 * 该方法仅用来更新已存在的箭头颜色，并不用于新增箭头
 * 由于链路的颜色箭头不能同步在 topoEdge.js(afterDraw 只能处理自定义的元素，箭头不是自定义) 里处理，所以用该方法补足同步处理过程
 * @param {*} edgeModel 链路对象 getModle() 的返回值
 * @param {*} options 按需定义字段
 * @returns 注意调用该函数时，需要同时把 return 值（即edgeModel)写入节点的 update 方法中，才能正常更新。如 item.update({style: edgeModel.style})
 */
const updateArrowColor = (edgeModel, options) => {
  if (!options) {
    return edgeModel;
  }
  if (options.updateModel) {
    edgeModel = { ...edgeModel, ...options.updateModel };
  }

  const result = formatEdgeColor(edgeModel, { AlarmLevel: options.AlarmLevel });

  if (edgeModel.style.startArrow && edgeModel.style.opacity !== 0) {
    edgeModel.style.startArrow.fill = result.stroke;
    edgeModel.style.startArrow.stroke = result.stroke;
  }
  if (edgeModel.style.endArrow && edgeModel.style.opacity !== 0) {
    edgeModel.style.endArrow.fill = result.stroke;
    edgeModel.style.endArrow.stroke = result.stroke;
  }
  return edgeModel;
};

const globalConfigApplyElement = (model, config, options = {}) => {
  /**
   * config: 全局设置 {
   *    nodeSize: 图元尺寸,
   *    nodeStyle: 图元风格
   *    nodeFontSize: 文本大小
   *    labelColor: 文本颜色
   *    nodeLabelType: 图元下标
   *    lineShape: 线条形状
   *    lineDash: 实虚线
   *    lineArrow: 箭头
   *    lineWidth: 粗细
   *    lineFontSize: 文本大小
   *    lineTextColor: 文本颜色
   *    linkLabelType: 链路下标
   * }
   */
  if (!config) {
    return model;
  }
  let newModel = structuredClone(model);
  const {
    nodeSize = 50,
    nodeStyle,
    nodeFontSize = 12,
    labelColor,
    nodeLabelType,
    lineShape,
    lineDash,
    lineArrow,
    lineWidth,
    lineFontSize = 12,
    lineTextColor,
    linkLabelType,
  } = config;

  if (model.type.includes("node")) {
    newModel.width = nodeSize;
    newModel.height = nodeSize;
    if (nodeStyle === "normal") {
      newModel.type = "topo-node";
    } else if (nodeStyle === "card") {
      newModel.type = "topo-node-card";
    }
    if (newModel.config) {
      // nodeFontSize
      newModel.config.fontSize = nodeFontSize;
      // nodeLabelType
      newModel.config.nodeLabelType = nodeLabelType;
    }
    // labelColor
    if (newModel.style?.text) {
      newModel.style.text.color = labelColor;
    }
  }
  if (
    ["topo-line", "topo-quadratic", "topo-polyline", "topo-cubic"].includes(
      model.type
    )
  ) {
    // lineShape
    if (model.type !== "topo-quadratic") {
      newModel.type = lineShape;
      newModel.shape = lineShape;
    }
    // lineDash
    if (lineDash === 1) {
      newModel.style.lineDash = 1;
    } else if (lineDash === 4) {
      newModel.style.lineDash = [4];
    }
    // lineArrow
    if (lineArrow !== "topo-line") {
      // 有箭头
      const result = formatEdgeColor(newModel, {
        AlarmLevel: options.AlarmLevel,
      });
      const arrowType = arrowOptions.map((item) => item.img);
      const isAll = lineArrow === "left-right";
      const start = lineArrow === "left";
      const end = lineArrow === "right";
      if (isAll || start) {
        newModel.style.startArrow = {
          path: G6.Arrow.vee(10, 10, nodeSize / 2),
          fill: result.stroke,
          stroke: result.stroke,
          lineDash: [0],
          d: nodeSize / 2,
        };
      }
      if (isAll || end) {
        newModel.style.endArrow = {
          path: G6.Arrow.vee(10, 10, nodeSize / 2),
          fill: result.stroke,
          stroke: result.stroke,
          lineDash: [0],
          d: nodeSize / 2,
        };
      }
    }
    if (newModel.style) {
      // lineWidth
      newModel.style.lineWidth = lineWidth;
      // lineTextColor
      newModel.style.text = lineTextColor;
    }
    if (newModel.config) {
      // lineLabelType
      newModel.config.linkLabelType = linkLabelType;
      // lineFontSize
      newModel.config.fontSize = lineFontSize;
    }
  }

  return newModel;
};

const makeItemCapture = (items, update = false) => {
  if (!items) {
    return;
  }
  items.forEach((item) => {
    item.enableCapture(update);
  });
};

const formatTextColor = ({ fill, ref }) => {
  if (ref.mode === "widget") {
    // 是否匹配主题色，默认true
    if (ref.matchingThemeColor) {
      fill = ref.$$theme === "dark" ? "#ffffff" : "#000000";
    }
    // 工业大屏用
    if (ref.theme === "dark") {
      fill = ref.theme === "dark" ? "#ffffff" : "#000000";
    }
  } else if (
    ref.config?.backgroundSet.bgImg === "" &&
    !ref.config?.backgroundSet.usePureColor
  ) {
    // 阻止底色与主题色相同导致文本看不清
    if (fill === "#000000" && ref.$$theme === "dark") {
      fill = "#ffffff";
    }
    if (fill === "#ffffff" && ref.$$theme === "light") {
      fill = "#000000";
    }
  }
  return fill;
};

const hasPermission = (str, permissions) => {
  /**
   * 判断权限
   * @param {string} str 权限字符串
   * @param {array} permissions 权限列表
   */
  if (!str || !permissions) {
    return false;
  }
  return permissions.includes(str);
};

// 是否响应用户交互
const shouldInteraction = ({ self }) => {
  if (self.mode == "widget") {
    return false;
  }
  if (document.fullscreenElement) {
    return false;
  }
  return true;
};

const allNodesIsSyncNode = (data) => {
  if (data.length === 0) {
    return false;
  } else {
    return data.every(
      (item) => item.x === null || item.x === 0 || item.x === Infinity
    );
  }
};

const floatImageTool = (graph) => {
  const nodes = graph.getNodes();
  return {
    disableInteract() {
      nodes.forEach((node) => {
        const model = node.getModel();
        if (isFloatImgById(model.id)) {
          node.toBack();
          node.enableCapture(false);
        }
      });
    },
    enableInteract() {
      nodes.forEach((node) => {
        const model = node.getModel();
        if (isFloatImgById(model.id)) {
          node.enableCapture(true);
        }
      });
    },
    toBack() {
      nodes.forEach((node) => {
        const model = node.getModel();
        if (isFloatImgById(model.id)) {
          node.toBack();
        }
      });
    },
  };
};

const TopoAlarmTool = {
  show({ self }) {
    const graphContainer = self.$refs.topoContainer;
    self.graph.changeSize(
      graphContainer.clientWidth,
      graphContainer.clientHeight - 300
    );
  },
  hide({ self }) {
    const graphContainer = self.$refs.topoContainer;
    self.graph.changeSize(
      graphContainer.clientWidth,
      graphContainer.clientHeight
    );
  },
};

const isIpInSubNet = (ip, subnet) => {
  if (!ip) {
    return false;
  }
  // 检查输入的ip 是否在 subnet 之中,subnet是一个网段格式如下：192.168.0.1-192.168.0.200
  // 首先检查是否为IP范围格式 (如: 192.168.0.1-192.168.0.200)
  const ipRangeFormatRegex =
    /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}-\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
  if (ipRangeFormatRegex.test(subnet)) {
    // 解析IP范围
    const [startIp, endIp] = subnet.split("-");
    const startIpParts = startIp.split(".").map((part) => parseInt(part, 10));
    const endIpParts = endIp.split(".").map((part) => parseInt(part, 10));
    const ipParts = ip.split(".").map((part) => parseInt(part, 10));

    // 验证输入的IP是否有效
    const isValidIp = ipParts.every((part) => part >= 0 && part <= 255);
    if (!isValidIp) {
      return false;
    }

    // 验证起始和结束IP是否有效
    const isValidStartIp = startIpParts.every(
      (part) => part >= 0 && part <= 255
    );
    const isValidEndIp = endIpParts.every((part) => part >= 0 && part <= 255);
    if (!isValidStartIp || !isValidEndIp) {
      return false;
    }

    // 将IP地址转换为数字进行比较
    const ipNum =
      (ipParts[0] << 24) + (ipParts[1] << 16) + (ipParts[2] << 8) + ipParts[3];
    const startIpNum =
      (startIpParts[0] << 24) +
      (startIpParts[1] << 16) +
      (startIpParts[2] << 8) +
      startIpParts[3];
    const endIpNum =
      (endIpParts[0] << 24) +
      (endIpParts[1] << 16) +
      (endIpParts[2] << 8) +
      endIpParts[3];

    // 检查IP是否在范围内
    return ipNum >= startIpNum && ipNum <= endIpNum;
  }

  // 检查是否为CIDR格式 (如: 192.168.1.0/24)
  const cidrRegex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,2}$/;
  if (cidrRegex.test(subnet)) {
    const [network, prefixLength] = subnet.split("/");
    const prefix = parseInt(prefixLength);

    if (prefix < 0 || prefix > 32) {
      return false;
    }

    const ipParts = ip.split(".").map((part) => parseInt(part, 10));
    const networkParts = network.split(".").map((part) => parseInt(part, 10));

    // 验证IP和网络地址的有效性
    const isValidIp = ipParts.every((part) => part >= 0 && part <= 255);
    const isValidNetwork = networkParts.every(
      (part) => part >= 0 && part <= 255
    );

    if (!isValidIp || !isValidNetwork) {
      return false;
    }

    // 将IP和网络地址转换为32位数字
    const ipNum =
      (ipParts[0] << 24) + (ipParts[1] << 16) + (ipParts[2] << 8) + ipParts[3];
    const networkNum =
      (networkParts[0] << 24) +
      (networkParts[1] << 16) +
      (networkParts[2] << 8) +
      networkParts[3];

    // 创建子网掩码
    const mask = ~((1 << (32 - prefix)) - 1);

    // 检查IP是否在网络中
    return (ipNum & mask) === (networkNum & mask);
  }

  const ipRangeRegex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
  if (ipRangeRegex.test(ip)) {
    const ipParts = ip.split(".").map((part) => parseInt(part, 10));
    // 检查是否为 192.168.200.x 范围
    if (ipParts[0] === 192 && ipParts[1] === 168 && ipParts[2] === 200) {
      // 检查最后一个字段是否在 1-200 范围内
      if (ipParts[3] >= 1 && ipParts[3] <= 200) {
        return true;
      }
    }
  }

  return false;
};

const getSpecialNodes = (graph) => {
  const cacheRemoveNodes = [];
  const cacheRemoveEdges = [];
  const floatBgNodes = graph
    .getNodes()
    .filter((item) => isFloatImgById(item.getModel().id));
  const lockedNodes = graph
    .getNodes()
    .filter((item) => item.getModel().config.isLock || item.getModel().isLock);
  return {
    FloatBgNodesTool: {
      remove() {
        floatBgNodes.forEach((item) => {
          cacheRemoveNodes.push(item);
          graph.removeItem(item);
        });
      },
      add() {

      }
    },
    LockedNodesTool: {
      remove() {
        lockedNodes.forEach((node) => {
          cacheRemoveNodes.push(node.getModel());
          cacheRemoveEdges.push(
            ...node.getEdges().map((edge) => edge.getModel())
          );
          graph.removeItem(node);
        });
      },
      add() {
        // 这里应该优化为布局结束后回调 additem
        setTimeout(() => {
          cacheRemoveNodes.forEach((node) => {
            let revertItem = graph.addItem("node", node);
            if (node.config.isLock) {
              revertItem.lock();
            }
          });
          cacheRemoveEdges.forEach((edge) => {
            graph.addItem("edge", edge);
          });
        }, 2000);
      },
    },
  };
};

export {
  allNodesIsSyncNode,
  combosToG6,
  combosToServer,
  edgesToG6,
  edgesToServer,
  executeAnimation,
  floatImageTool,
  formatBytes,
  formatComboCollapsedEdgeColor,
  formatEdgeColor,
  formatEdgeLabel,
  formatTextColor,
  formatUptime,
  getAlignType,
  getDefaultColor,
  getFloatImgModels,
  getFloatImgModelsMap,
  getPosIndex,
  globalConfigApplyElement,
  Grid,
  hasPermission,
  isFloatImgById,
  isTerminalNode,
  isVirtualNode,
  isWholeNetTopo,
  makeItemCapture,
  nodesToG6,
  nodesToServer,
  renderHull,
  shouldInteraction,
  TopoAlarmTool,
  updateArrowColor,
  isIpInSubNet,
  getSpecialNodes,
};
