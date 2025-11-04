import { linkLabelOptions, topoNodeData, lldpNodeData } from "../config/constant";
import G6 from "@antv/g6";

// 表结构到节点对象
const lldpNodesToG6 = (serverNodesData, options) => {
  const result = [];
  serverNodesData.forEach((item) => {
    const { width, height, id, config, type } = item;
    if (!config) {
      item.config = lldpNodeData.config;
    }
    let node = {
      ...lldpNodeData,
      ...item,
      id: id.toString(),
    };

    if (['node'].includes(item.type)) {
      if (config && config.nodeType) {
        node.type = config.nodeType;
      } else {
        node.type = "lldp-node";
      }
    }

    if (node.parentId) {
      node.comboId = node.parentId.toString();
    }
    result.push(node);
  });

  return result;
}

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

    if (['node', 'virtualNode', 'topo-node'].includes(item.type)) {
      if (config && config.nodeType) {
        node.type = "lldp-" + config.nodeType;
      } else {
        node.type = "lldp-topo-node";
      }
    }

    node.img = img || topoNodeData.img;
    node.originImg = node.img;

    if (node.parentId) {
      node.comboId = node.parentId.toString();
    }
    result.push(node);
  });

  // 处理同步数据中，没有 x y 的情况。暂定没有位置信息的节点，统一放置在左下角，水平对齐
  const nodesWithoutPos = result.filter(item => item.x === null || item.y === null);
  if (nodesWithoutPos.length > 0) {
    const minX = Math.min(...allX);
    const maxY = Math.max(...allY);
    const rectSize = Math.ceil(Math.sqrt(result.length));

    result.forEach((item, index) => {
      const row = Math.floor(index / rectSize);
      const col = (index % rectSize) + 1;
      if (item.x === null || item.y === null) {
        item.x = 125 * col + minX;
        item.y = 100 * row + maxY;
      }
      // item.width = item.width === null ? 50 : item.width;
      // item.height = item.height === null ? 50 : item.height;
    })
  }


  return result;
}

// 表结构到链路对象
const lldpEdgesToG6 = (serverEdgesData, topoConfig, graph, options) => {
  let AlarmLevel = {};
  if (options) {
    AlarmLevel = options.AlarmLevel;
  }

  const result = [];
  serverEdgesData.forEach(item => {
    let { label, config, style, id, fromId, toId,
      fromResourceId, toResourceId, tempFromId, tempToId, type, source, target } = item;

    let resultLabel = '';
    if (config && config.resourceInfo) {
      // 物理链路
      resultLabel = formatEdgeLabel(item);
    } else {
      // 示意链路
      resultLabel = config?.labelName;
    }

    label = resultLabel;

    let edge = {
      ...item,
      type: "lldp-line", // *此写法是为了兼容老数据，一般情况下只会获取 shape
      label,
      source: fromId?.toString() || fromResourceId?.toString() || tempFromId?.toString() || source,
      target: toId?.toString() || toResourceId?.toString() || tempToId?.toString() || target,
      style: {
        ...style,
        lineWidth: style?.lineWidth || 2,
        lineDash: style?.lineDash === 1 ? 1 : [style?.lineDash],
        fill: "#9A9A9A ",
        stroke: "#9A9A9A ",
      },
      labelCfg: {
        style: {
          fill: "#262626",
          fontSize: config?.fontSize || 12,
        },
      },
    }

    if (edge.config?.isVirtualEdge) {
      if (edge.showLabel) {
        edge.config.linkLabelType = [linkLabelOptions[0].value];
      } else {
        edge.config = {
          ...edge.config,
          linkLabelType: [],
        }
      }
    } else {
      if (edge.config?.linkLabelType) {
        // console.log('!!',);
      } else {
        edge.config = {
          ...edge.config,
          linkLabelType: [],
        }
      }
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
        refY: 0
      }
    }

    result.push(edge);
  })
  return result;
}
// 表结构到链路对象
const edgesToG6 = (serverEdgesData, topoConfig, noDiscoveryTopoLines, graph, options) => {
  let AlarmLevel = {};
  if (options) {
    AlarmLevel = options.AlarmLevel;
  }

  const result = [];
  serverEdgesData.forEach(item => {
    let { shape, label, config, style, id, fromId, toId,
      fromResourceId, toResourceId, tempFromId, tempToId, type, source, target } = item;


    let tempId = "";

    if (id === undefined) {
      tempId = `temp_${(Math.random() + 1).toString(36).substring(7)}_${new Date().getSeconds()}`;
    } else {
      // !如果编辑未保存的临时节点，那么不修改id
      if (id.toString().includes('temp')) {
        tempId = id;
      } else {
        tempId = `${id.toString().includes('edge') ? id : (id || resourceId) + '-edge'}`;
      }
    }

    let resultLabel = '';
    if (config && config.resourceInfo) {
      // 物理链路
      resultLabel = formatEdgeLabel(item);
    } else {
      // 示意链路
      resultLabel = config?.labelName;
    }

    label = resultLabel;

    const edgeType = {
      "topo-line": "lldp-topo-line",
      "topo-quadratic": "lldp-topo-quadratic",
      "topo-polyline": "lldp-topo-polyline",
      "topo-cubic": "lldp-topo-cubic",
      "topo-arc": "lldp-topo-arc",
      "lldp-quadratic": "lldp-quadratic",
    }

    let edge = {
      ...item,
      id: tempId,
      type: edgeType[shape] || shape || "lldp-topo-line", // *此写法是为了兼容老数据，一般情况下只会获取 shape
      label,
      source: fromId?.toString() || fromResourceId?.toString() || tempFromId?.toString() || source,
      target: toId?.toString() || toResourceId?.toString() || tempToId?.toString() || target,
      style: {
        ...style,
        lineWidth: style?.lineWidth || 2,
        lineDash: style?.lineDash === 1 ? 1 : [style?.lineDash],
        stroke: "#5dbc50"
      },
      labelCfg: {
        style: {
          fill: style?.text?.color || topoConfig.lineTextColor,
          fontSize: config?.fontSize || 12,
        },
      },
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
        }
      }
    } else {
      if (edge.config?.linkLabelType) {
        // console.log('!!',);
      } else {
        edge.config = {
          ...edge.config,
          linkLabelType: [],
        }
      }
    }

    if (edge.config?.controlPoints) {
      edge.controlPoints = edge.config.controlPoints;
    }

    if (edge.type !== "lldp-topo-polyline") {
      edge.controlPoints = [];
      if (edge.config) {
        edge.config.controlPoints = [];
      }
    }

    if (edge.config?.curveOffset != null) {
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
        refY: 0
      }
    }


    if (edge.type === 'lldp-topo-polyline') {
      // 折线
      edge.style.startArrow = false;
      edge.style.endArrow = false;
    } else {
      if (edge.config?.arrow) {
        // 箭头类型
        const arrowType = ["lldp-topo-line", "left-right", "left", "right"];
        const isAll = edge.config.arrow === "left-right";
        const start = edge.config.arrow === "left";
        const end = edge.config.arrow === "right";

        const result = formatEdgeColor(edge, { AlarmLevel });
        const currentNodes = graph?.getNodes();

        if (isAll || start) {
          let fromNode = graph?.findById(edge.source.toString());
          if (!fromNode && currentNodes) {
            fromNode = currentNodes.filter(
              (item) => item.getModel().resourceId?.toString() === edge.source?.toString()
            )[0];
          }
          let width = 50;
          if (fromNode) {
            const model = fromNode.getModel();
            width = model.width || width;
            if (model.type === "lldp-topo-node-card") {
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
              (item) => item.getModel().resourceId?.toString() === edge.target?.toString()
            )[0];
          }
          let width = 50;
          if (toNode) {
            const model = toNode.getModel();
            width = model.width || width;
            if (model.type === "lldp-topo-node-card") {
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


    result.push(edge);
  })
  return result;
}

const getAlignType = (type, nodeItems) => {
  const yAxis = ['verticalAvg'];
  let sortableX = []
  let sortableY = []
  if (yAxis.includes(type)) {
    sortableY = nodeItems.sort((a, b) => {
      return a.getModel().y - b.getModel().y;
    });
  } else {
    sortableX = nodeItems.sort((a, b) => {
      return a.getModel().x - b.getModel().x;
    });
  }


  let nodes = nodeItems.map(item => item.getModel());
  const allX = nodes.map(item => item.x);
  const { allMinX, allMaxX, allMinY, allMaxY } = nodeItems.reduce((acc, cur) => {
    const itemBox = cur.getBBox();
    acc.allMinX.push(itemBox.minX);
    acc.allMaxX.push(itemBox.maxX);
    acc.allMinY.push(itemBox.minY);
    acc.allMaxY.push(itemBox.maxY);
    return acc;
  }, { allMinX: [], allMaxX: [], allMinY: [], allMaxY: [] })

  const allY = nodes.map(item => item.y);
  const minX = Math.min(...allMinX);
  const maxX = Math.max(...allMaxX);
  const minY = Math.min(...allMinY);
  const maxY = Math.max(...allMaxY);
  const centerItem = nodeItems[0].getBBox();
  const { centerX, centerY } = centerItem;
  const result = [];
  switch (type) {
    case "left":
      nodeItems.forEach(item => {
        result.push({ node: item, model: { ...item.getModel(), x: Math.round(minX) } })
      })
      break;
    case "right":
      nodeItems.forEach(item => {
        const itemBox = item.getBBox();
        result.push({ node: item, model: { ...item.getModel(), x: Math.round(maxX - itemBox.width) } })
      })
      break;
    case "centerHorizontal":
      nodeItems.forEach(item => {
        const itemBox = item.getBBox();
        result.push({ node: item, model: { ...item.getModel(), x: centerX - itemBox.width / 2 } })
      })
      break;
    case "verticalCenter":
      nodeItems.forEach(item => {
        const itemBox = item.getBBox();
        result.push({ node: item, model: { ...item.getModel(), y: centerY - itemBox.height / 2 } })
      })
      break;
    case "top":
      nodeItems.forEach(item => {
        result.push({ node: item, model: { ...item.getModel(), y: Math.round(minY) } })
      })
      break;
    case "bottom":
      nodeItems.forEach(item => {
        const itemBox = item.getBBox();
        result.push({ node: item, model: { ...item.getModel(), y: Math.round(maxY - itemBox.height) } })
      })
      break;
    case "horizontalAvg":
      const startX = sortableX[0].getBBox().x;
      const avgX = (sortableX.at(-1).getBBox().x - startX) / (nodes.length - 1);
      sortableX.forEach((item, index) => {
        const offX = startX + index * avgX;
        result.push({ node: item, model: { ...item.getModel(), x: offX } })
      })
      break;
    case "verticalAvg":
      const startY = sortableY[0].getBBox().y;
      const avgY = (sortableY.at(-1).getBBox().y - startY) / (nodes.length - 1);
      sortableY.forEach((item, index) => {
        const offY = startY + index * avgY;
        result.push({ node: item, model: { ...item.getModel(), y: offY } })
      })
      break;

    default:
      break;
  }
  return result;
}


const combosToServer = (g6CombosData) => {
  const result = [];
  g6CombosData.forEach(item => {
    const { config, x, y, width, height, img, label, type, id } = item.getModel();
    let tempItem = {
      ...item.getModel(),
      x: parseInt(x),
      y: parseInt(y),
    };

    if (id.includes("temp")) {
      tempItem.tempId = tempItem.id;
      delete tempItem.id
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
        collapsed: collapsed
      }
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
  })

  return result;
}

const combosToG6 = (serverCombosData, topoConfig) => {
  const result = [];
  serverCombosData.forEach(item => {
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
    }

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
}

const executeAnimation = (node, graph, focus = true) => {

  graph.get('canvas').set('localRefresh', false)
  // graph.stopAnimate();
  let targetImg = node.get('group').findAll(() => true);
  const { type } = node.getModel();
  // normal style

  if (focus) {
    graph.stopAnimate();
    graph.focusItem(node, true, {
      easing: 'easeCubic',
      duration: 400,
    });
  }

  if (type === "lldp-topo-node") {
    const hideItems = []
    targetImg.forEach(item => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get('name');

      // 不响应动画
      if ([
        "alarm-marker-shape",
        "alarm-text-shape",
        "performance-circle-shape",
        "breath-circle-shape",
        "rm-device-node-image-shape"
      ].includes(name)) {
        item.hide();
        hideItems.push(item);
        return;
      }

      if (name.includes("node-text-shape")) {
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
            easing: 'easeCubic',
          },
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
            easing: 'easeCubic',
            callback: () => {
              hideItems.forEach(item => {
                item.show();
              })
            }
          },
        );
      }
    })
  }

  if (type === 'lldp-topo-node-card') {
    const hideItems = []
    targetImg.forEach(item => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get('name');

      // 不响应动画
      if ([
        // 'card-node-image-shape',
        "card-alarm-marker-shape",
        "card-alarm-text-shape",
        "card-breath-circle-shape",
        "rm-device-node-image-shape"
      ].includes(name)) {
        item.hide();
        hideItems.push(item);
        return;
      }

      if (name.includes("card-node-text-rect-shape")) {
        // 卡片模式文字底图色块
        const textHeight = item.attr('height');

        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            const sizeRatio = width / height;
            return {
              x: x - diff / 2,
              y: y + diff / 4,
              width: parseInt(width + diff),
              height: parseInt(textHeight + diff * 0.8 / sizeRatio),
            };
          },
          {
            duration: 2000,
            easing: 'easeCubic',
          },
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
            easing: 'easeCubic',
          },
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
            easing: 'easeCubic',
            callback: () => {
              hideItems.forEach(item => {
                item.show();
              })
            }
          },
        );
      }
    })
  }

  setTimeout(() => {
    graph.get('canvas').set('localRefresh', true);
  }, 3000)
};

const isFloatImgById = (id) => {
  return id === "floatImgNode";
};

const isVirtualNode = (model) => {
  return model.config?.isVirtualNode;
}

const Grid = {
  show: () => {
    const appMain = document.getElementsByClassName("app-main")[0];
    const gridDiv = document.getElementsByClassName("g6-grid-container")[0];
    const templateDiv = document.getElementsByClassName("template_resize_container")[0];
    if (appMain) {
      // appMain.style.background = "none";
    }
    if (templateDiv) {
      templateDiv.style.background = "none";
    }
    gridDiv.style.display = "block";
    gridDiv.style.backgroundColor =
      "var(--basic-bg-color)";
  },
  hide: (parent) => {
    const appMain = document.getElementsByClassName("app-main")[0];
    let gridDiv = null;
    if (parent) {
      gridDiv = parent.getElementsByClassName("g6-grid-container")[0];
    } else {
      gridDiv = document.getElementsByClassName("g6-grid-container")[0];
    }
    const templateDiv = document.getElementsByClassName("template_resize_container")[0];
    if (appMain) {
      appMain.style.background = "";
    }
    if (templateDiv) {
      templateDiv.style.background = "";
    }
    gridDiv.style.display = "none";

  }
}

const formatEdgeLabel = (edgeModel) => {
  let resultLabel = '';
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

      const { label, metaClass, ip, fromPortName, toPortName, } = config.resourceInfo;
      const switchLabel = config.linkLabelType || [];

      if (switchLabel.length === 0) {
        resultLabel = ""
      }

      if (switchLabel.includes("labelName") && labelName) {
        // 链路名称
        resultLabel += labelName + '\n';
      }

      if (switchLabel.includes("label") && label) {
        // 资源名称
        resultLabel += label + '\n';
      }

      if (switchLabel.includes("port")) {
        // resultLabel += `[${fromPortName || '空'}]-[${toPortName || '空'}]\n`;
      }
    }

  }

  return resultLabel;
}

const formatEdgeColor = (edgeModel, options) => {
  let { deviceOff, style, workingState, stpStatus, maxLevel } = edgeModel;
  let { AlarmLevel, alarmFilter } = options;

  let result = {
    stroke: "#5dbc50",
    lineDash: style.lineDash,
  }

  if (workingState === "offline") {
    result.stroke = "#f00";
    result.lineDash = 1;
  } else if (stpStatus && stpStatus !== "0") {
    // 环网链路阻塞，绿色
    result.stroke = "#5dbc50";
    result.lineDash = 4;
  } else {
    result.stroke = "#5dbc50"; // green
  }

  // 一端离线
  if (deviceOff) {
    result.stroke = "#ec3f3f";
  }

  // if (!alarmFilter) {
  //   alarmFilter = 1;
  // }

  // if (
  //   AlarmLevel[maxLevel]?.color
  //   && maxLevel >= alarmFilter
  // ) {
  //   result.stroke = AlarmLevel[maxLevel]?.color;
  // }

  return result;
}


const getPosIndex = (target, edgeShape) => {
  let wantPos = 0;
  const shape = edgeShape;
  for (let i = 0; i <= 200; i++) {
    const indexPoint = shape.getPoint(i / 200);
    const distance = Math.sqrt(Math.pow(target.x - indexPoint.x, 2) + Math.pow(target.y - indexPoint.y, 2));
    if (distance < 5) {
      wantPos = i;
    }
  }
  return wantPos;
}

const formatTextColor = ({ fill, ref }) => {
  // 工业大屏模式下的文本颜色处理
  if (ref.mode === "widget") {
    // 是否匹配主题色，默认true
    if (ref.matchingThemeColor) {
      return ref.$$theme === "dark" ? "#ffffff" : "#000000";
    }

    // 工业大屏用
    return ref.theme === "dark" ? "#ffffff" : "#000000";
  }

  // 普通模式下，防止文本颜色与背景色冲突
  if (ref.config?.backgroundSet.bgImg === "" &&
      !ref.config?.backgroundSet.usePureColor) {
    // 阻止底色与主题色相同导致文本看不清
    if (fill === "#000000" && ref.$$theme === "dark") {
      return "#ffffff";
    }
    if (fill === "#ffffff" && ref.$$theme === "light") {
      return "#000000";
    }
  }

  return fill;
};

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

const isWholeNetTopo = (name) => {
  return name === 'default_topology';
}

const formatBytes = (bytes, decimals = 2) => {
  // if (!+bytes) return '0 Bytes'
  if (bytes.toString().includes('bit/s')) {
    if (bytes.toString().includes('E')) {
      bytes = bytes.replace('bit/s', '');
      const [value, unit] = bytes.split('E');
      bytes = parseFloat(value / 8) * Math.pow(10, unit);
    } else {
      bytes = parseFloat(bytes) / 8;
    }
  }

  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']

  const i = Math.floor(Math.log(bytes) / Math.log(k))
  if (isNaN(i) || !isFinite(i)) {
    return '0 bit'
  }
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

const renderHull = (graph, nodesIds, combosId = []) => {
  graph.removeHulls();

  if (nodesIds.length === 0 || !nodesIds) {
    return;
  }

  if (combosId.length > 0) {
    Array.from(new Set(combosId)).forEach(item => {
      const combo = graph.findById(item);
      const model = combo.getModel();
      graph.updateItem(combo, {
        config: {
          ...model.config,
          isLock: true
        }
      })
      graph.expandCombo(combo);
    })
  }

  return graph.createHull({
    id: "storm-hull",
    type: "bubble",
    members: nodesIds,
    padding: 10,
    style: {
      fill: "#FF4F4F",
      stroke: "#FF0000",
    },
  });
}

const getLldpNodeId = (resourceId, key, chassisId, ifIndex) => {
  if(resourceId != null && resourceId !== '') {
    return 'lldp-node_' + resourceId
  }
  return 'lldp-node_' + key + '_' + chassisId + '_' + ifIndex
}

const getLldpEdgeId = (fromNodeId, toNodeId, ifIndex, chassisId) => {
  return fromNodeId + '-' + toNodeId + '-' + ifIndex + '_' + chassisId
}

export {
  lldpNodesToG6,
  nodesToG6,
  lldpEdgesToG6,
  edgesToG6,
  combosToServer,
  combosToG6,
  getAlignType,
  executeAnimation,
  isFloatImgById,
  isVirtualNode,
  Grid,
  formatEdgeLabel,
  formatEdgeColor,
  getPosIndex,
  isWholeNetTopo,
  formatBytes,
  renderHull,
  getLldpNodeId,
  getLldpEdgeId,
  formatTextColor,
  formatComboCollapsedEdgeColor,
}
