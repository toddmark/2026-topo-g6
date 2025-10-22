import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";
import utils from "@/utils/utils";
import { formatEdgeColor } from "../../g6Assets/utils";
const { uuid } = utils;

export const edgesToG6 = (edges, AlarmLevel) => {
  return edges.map((edge) => {
    edge._data = { ...edge };
    edge.source = edge.fromIp == null ? `${edge.fromId}` : edge.fromIp; // 优先使用fromIp，fromId兜底
    edge.target = edge.toIp == null ? `${edge.toId}` : edge.toIp; // 优先使用toIp，toId兜底

    edge._uuId = uuid();
    edge._id = edge.id;
    edge.style = edge.style || {};

    const colorStyle = formatEdgeColor(edge, { AlarmLevel });

    edge.style = {
      ...colorStyle,
      lineWidth: 1,
    };

    if (edge.id == null) {
      edge.ifShowAdd = true;
      edge.style.stroke = "#9A9A9A";
    }

    // stpStatus: "F"|"T" 代表绘制在起始端或结束端
    if (["F", "T"].includes(edge.stpStatus)) {
      edge.ifShowBlock = true;
      edge.style.lineDash = [4];
    }

    edge._label = edge.label;
    edge.label = "";

    return { ...edge };
  });
};

export const nodesToG6 = (nodes) => {
  return nodes.map((node) => {
    node.type = TOPO_NODE;
    node._id = node.id; // 保存原始id

    node.id = node.ip == null ? `${node.id}` : node.ip; // G6使用id作为target和source的值，而link的source和target的值为ip值

    node._label = node.label; // 保存原始label
    node.label = node.ip || node._label; // 使用ip作为label

    return node;
  });
};

export const isNodeDiseditable = (args = {}) => {
  const { model } = args;
  // 是否是终端定位节点
  const isTerminalNode = model.type === "topo-node-terminal";

  return isTerminalNode;
};
