import { linkLabelOptions, topoNodeData, floatBg, arrowOptions } from "../constant";
import G6 from "@antv/g6";
import EdgeTool from "../g6Class/edgeClass/edge.c.js";

// 节点对象到表结构
const nodesToServer = (g6NodesData) => {
  const result = [];
  g6NodesData.forEach((item) => {
    const { x, y, width, height, img, label, type, id } = item.getModel();
    if (type === "topo-node-terminal") {
      return;
    }

    // 过滤悬浮背景节点
    if (id.includes(floatBg)) {
      return;
    }

    let tempItem = {
      ...item.getModel(),
    };

    if (tempItem.config === undefined) {
      tempItem.config = {};
    }

    if (id.includes("temp")) {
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

// 表结构到节点对象
const nodesToG6 = (serverNodesData, options) => {
  let result = [];
  const allX = [];
  const allY = [];
  serverNodesData.forEach((item) => {
    const { x, y, width, height, img, label, id, config, type } = item;
    if (type === "group") {
      // combos 类型需要另外处理
      return;
    }
    allX.push(x);
    allY.push(y);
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
  const nodesWithoutPos = result.filter(
    (item) => item.x === null || item.y === null
  );
  if (nodesWithoutPos.length > 0) {
    const minX = Math.min(...allX);
    const maxY = Math.max(...allY);
    const rectSize = Math.ceil(Math.sqrt(result.length));

    result = result.map((item, index) => {
      const row = Math.floor(index / rectSize);
      const col = (index % rectSize) + 1;
      if (item.x === null || item.y === null) {
        item.x = 125 * col + minX;
        item.y = 100 * row + maxY;
      }

      item = globalConfigApplyElement(item, options.topoConfig);
      // item.width = item.width === null ? 50 : item.width;
      // item.height = item.height === null ? 50 : item.height;
      return item;
    });
  }

  return result;
};

// 链路对象到表结构
const edgesToServer = (g6EdgesData, clearId = true) => {
  const result = [];
  g6EdgesData.forEach((item) => {
    const { id, source, target, type, style, config } = item.getModel();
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
    }

    if (tempLine.controlPoints?.length >= 0) {
      tempLine.config.controlPoints = tempLine.controlPoints;
    }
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
        style: {
          fill: textColorFill,
          fontSize: config?.fontSize || 12,
        },
      },
    };

    if (config && config.disableLineDash) {
      edge.style.lineDash = edge.style.lineDash[0];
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
        const arrowType = ["topo-line", "left-right", "left", "right"];
        const isAll = edge.config.arrow === "left-right";
        const start = edge.config.arrow === "left";
        const end = edge.config.arrow === "right";

        const result = formatEdgeColor(edge, { AlarmLevel });
        const currentNodes = graph?.getNodes();

        if (isAll || start) {
          let fromNode = graph?.findById(edge.source.toString());
          if (!fromNode && currentNodes) {
            fromNode = currentNodes.filter(
              (item) =>
                item.getModel().resourceId?.toString() ===
                edge.source?.toString()
            )[0];
          }
          let width = 50;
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
          let width = 50;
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

    // 端口交换逻辑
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

    if (edge.config?.syncGlobalConfig) {
      edge = globalConfigApplyElement(edge, topoConfig, options);
      edge.config.syncGlobalConfig = false;
    }
    if (edge.config.disableLineShape) {
      edge.style.startArrow = false;
      edge.style.endArrow = false;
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
  const allX = nodes.map((item) => item.x);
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

  const allY = nodes.map((item) => item.y);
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

  if (focus) {
    graph.stopAnimate();
    graph.focusItem(node, true, {
      easing: "easeCubic",
      duration: 400,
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
            duration: 2000,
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
            duration: 2000,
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
            duration: 2000,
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
            duration: 2000,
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
            duration: 2000,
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
            duration: 2000,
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
            duration: 2000,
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
  }, 3000);
};

const isFloatImgById = (id) => {
  if (!id) {
    return false;
  }
  return id.includes(floatBg);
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

  //!颜色优先级： 环网链路阻塞 < 离线状态 = 一端离线 < 告警等级

  if (!alarmFilter) {
    alarmFilter = 1;
  }

  // 告警等级（最高优先级）
  if (
    AlarmLevel[maxLevel]?.color &&
    maxLevel >= alarmFilter &&
    monitorState !== "0"
  ) {
    return {
      stroke: AlarmLevel[maxLevel]?.color,
      lineDash: style.lineDash,
    };
  }

  // 一端离线（中等优先级）
  if (deviceOff) {
    return {
      stroke: "#ec3f3f",
      lineDash: style.lineDash,
    };
  }

  // 离线状态（中等优先级）
  if (workingState?.toUpperCase() === "OFFLINE") {
    return {
      stroke: "#EC3F3F", //red
      lineDash: 1,
    };
  }

  // 环网链路阻塞（最低优先级）
  if (stpStatus && EdgeTool.isBlockLink(edgeModel)) {
    // 环网链路阻塞，绿色
    return {
      stroke: "#9a9a9a",
      lineDash: 1,
    };
  }

  if (monitorState === "0") {
    // 默认返回绿色
    return {
      stroke: "#5dbc50",
      lineDash: style.lineDash,
    };
  }

  // 默认返回绿色
  return {
    stroke: "#5dbc50",
    lineDash: style.lineDash,
  };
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
  if (config) {
    if (config.nodeStyle !== "normal") {
      return;
    }
  }
  // if (nodesIds.length === 1) {
  //   // !一个风暴节点，会画个圆，难看
  //   return;
  // }

  if (lock) {
    return;
  }
  lock = true;
  const mode = graph.getCurrentMode();
  // if (mode !== 'default') {
  //   return;
  // }
  const hullMap = graph.getHulls();
  const hull = hullMap?.["storm-hull"];
  if (!nodesIds || nodesIds.length === 0) {
    if (hull) {
      graph.removeHulls();
    }
    lock = false;
    return;
  }

  if (combosId.length > 0) {
    Array.from(new Set(combosId)).forEach((item) => {
      const combo = graph.findById(item);
      const model = combo.getModel();
      //* 网络风暴不应该锁定分组，但要默认展开发生风暴的分组
      graph.expandCombo(combo);
      model.config.collapsed = false;
      graph.updateCombo(combo, {
        ...model,
      });
    });
  }
  if (!hull) {
    // graph.removeHulls();

    if (combosId.length > 0) {
      Array.from(new Set(combosId)).forEach((item) => {
        const combo = graph.findById(item);
        const model = combo.getModel();
        //* 网络风暴不应该锁定分组，但要默认展开发生风暴的分组
        graph.expandCombo(combo);
        model.config.collapsed = false;
        graph.updateCombo(combo, {
          ...model,
        });
      });
    }
    lock = false;
    // return;

    return graph.createHull({
      id: "storm-hull",
      type: "bubble",
      members: nodesIds,
      padding: nodesIds.length > 2 ? 10 : 70,
      style: {
        fill: "#FF4F4F",
        stroke: "#FF0000",
      },
    });
  } else {
    hull.updateData(nodesIds);
    lock = false;
    return hull;
  }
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

const makeItemCapture = (items, update = false) => {
  if (!items) {
    return;
  }

  items.forEach((item) => {
    item.enableCapture(update);
  });
};

const getDefaultColor = () => {
  return window.localStorage.getItem("theme") === "dark"
    ? "#ffffff"
    : "#000000";
};

/**
 * 由于链路的颜色箭头不能同步在 topoEdge.js 里处理，所以用该方法补足同步处理过程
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

const formatTextColor = ({ fill, ref }) => {
  if (ref.mode === "widget") {
    // 是否匹配主题色，默认true
    const backgroundSet = ref.config.backgroundSet;
    // 当底色为空，纯色为false时，可以匹配主题色（即用户没有设置过颜色）
    if (ref.matchingThemeColor && backgroundSet.bgImg === "" && !backgroundSet.usePureColor) {
      fill = ref.$$theme === "dark" ? "#ffffff" : "#000000";
    }
  } else if (ref.config?.backgroundSet.bgImg === "" || !ref.config) {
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

const TopoAlarm = {
  show({ self }) {
    const dom = self.getLeftTree().$refs["treeMenuContainer"];
    dom.style.height = "";
    dom.style.height = dom.clientHeight - 310 + "px";
  },
  hide({ self }) {
    const dom = self.getLeftTree().$refs["treeMenuContainer"];
    const graphContainer = self.$refs.topoContainer;
    dom.style.height = "";
    self.graph.changeSize(
      graphContainer.clientWidth,
      graphContainer.clientHeight
    );
  },
};

const globalConfigApplyElement = (model, config, options = {AlarmLevel: {}}) => {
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

const getSpecialNodes = (graph) => {
  const floatBgNodes = graph.getNodes().filter(item => isFloatImgById(item.getModel().id));
  return {
    floatBgNodes,
  }
}
const getLinkSubTitleColor = () => {
  return window.localStorage.getItem("theme") === "dark" ? "#000000" : "#ffffff";
}
const allNodesIsSyncNode = (data) => {
  if (data.length === 0) {
    return false;
  } else {
    return data.every(
      (item) => item.syncNode
    );
  }
};

export {
  allNodesIsSyncNode,
  combosToG6,
  combosToServer,
  edgesToG6,
  edgesToServer,
  executeAnimation,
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
  getSpecialNodes,
  globalConfigApplyElement,
  getLinkSubTitleColor,
  Grid,
  isFloatImgById,
  isVirtualNode,
  isWholeNetTopo,
  makeItemCapture,
  nodesToG6,
  nodesToServer,
  renderHull,
  TopoAlarm,
  updateArrowColor,
};
