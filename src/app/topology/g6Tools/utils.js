const nodesToServer = (g6NodesData) => {
  const result = [];
  g6NodesData.forEach((item) => {
    const { x, y, width, height, img, label, type, id } = item.getModel();
    let tempItem = {
      ...item.getModel()
    };
    if (id.includes("temp")) {
      tempItem.tempId = tempItem.id;
      delete tempItem.id
    } else {
      tempItem = { ...tempItem, id };
    }
    tempItem.type = tempItem.type === 'topo-node' ? "node" : "";
    result.push(tempItem);
  });
  return result;
}

const nodesToG6 = (serverNodesData) => {
  const result = [];
  serverNodesData.forEach((item) => {
    const { x, y, width, height, img, label, id } = item;
    let node = {
      ...item,
      id: id.toString()
    };
    node.type = item.type === 'node' ? "topo-node" : "";
    result.push(node);
  });
  return result;
}


const TYPES_LINE =["","quadratic","polyline"];

const edgesToServer = (g6EdgesData) => {
  const result = [];
  g6EdgesData.forEach(item => {
    const { id, source, target, type } = item.getModel();
    let tempLine = {
      ...item.getModel(),
      // 官方文档说默认值是 line，但是我这里获取的却是 quadratic, 是因为 G6.Util.processParallelEdges(edges) 会将线统一处理
      // https://g6.antv.antgroup.com/api/items/edge-properties
      type: type === 'quadratic' ? "1" : "2"
    }
    if (!isNaN(parseInt(source))) {
      tempLine.fromId = Number(source);
    } else if (source.includes('temp')) {
      // 新建的节点还未入库
      tempLine.tempFromId = source;
    }
    if (!isNaN(parseInt(target))) {
      tempLine.toId = Number(target);
    } else if (target.includes('temp')) {
      // 新建的节点还未入库
      tempLine.tempToId = target;
    }
    if (!isNaN(parseInt(id))) {
      tempLine = {
        ...tempLine,
        id: parseInt(id),
      };
    } else {
      delete tempLine.id
    }
    tempLine.type = type === "quadratic" ? "1" : "2";
    result.push(tempLine);
  })
  return result;
}

const edgesToG6 = (serverEdgesData) => {
  const result = [];
  serverEdgesData.forEach(item => {
    const { id, fromId, toId, fromResourceId, toResourceId, type } = item;
    let edge = {
      ...item,
      id: `${id || resourceId}-edge`,
      source: fromId?.toString() || fromResourceId?.toString(),
      target: toId?.toString() || toResourceId?.toString(),
      type: type === "1" ? "quadratic" : "",
    }
    result.push(edge);
  })
  return result;
}

export {
  nodesToServer,
  nodesToG6,
  edgesToServer,
  edgesToG6,
}
