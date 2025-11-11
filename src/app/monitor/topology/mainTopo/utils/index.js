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

/**
 * 创建一个防抖函数，确保函数在10秒内最多执行一次
 * 使用方法:
 *   1. 创建防抖函数实例: const debouncedFunc = debounceTenSeconds(func)
 *   2. 多次调用 debouncedFunc，函数实际只会每10秒执行一次
 * @param {Function} func 需要防抖的函数
 * @returns {Function} 防抖后的函数
 */
export const debounceTenSeconds = (func) => {
  // 为每个函数创建唯一的防抖状态
  if (!func._debounceState) {
    func._debounceState = {
      timeoutId: null,
      lastExecTime: 0
    };
  }

  const state = func._debounceState;
  let delay = 10000; // 10秒

  return function (args) {
    const currentTime = Date.now();
    if (args.delayTime) {
      delay = args.delayTime;
    }

    // 如果距离上次执行时间超过10秒，则立即执行
    if (currentTime - state.lastExecTime >= delay) {
      state.lastExecTime = currentTime;
      return func.apply(this, args);
    }

    // 清除之前的定时器
    if (state.timeoutId) {
      clearTimeout(state.timeoutId);
    }

    // 设置新的定时器，在延迟时间后执行
    state.timeoutId = setTimeout(() => {
      state.lastExecTime = Date.now();
      func.apply(this, args);
      state.timeoutId = null;
    }, delay - (currentTime - state.lastExecTime));
  };
};
