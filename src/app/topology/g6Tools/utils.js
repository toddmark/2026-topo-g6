const nodesToServer = (g6NodesData) => {
  const result = [];
  g6NodesData.forEach((item) => {
    const { x, y, width, height, img, label, type, id } = item.getModel();
    let tempItem = {
      ...item.getModel()
    };
    if (id.includes("temp")) {
      delete tempItem.id
    } else {
      tempItem = { ...tempItem, id };
    }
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
    result.push(node);
  });
  return result;
}

const edgesToServer = (g6EdgesData) => {
  const result = [];
  g6EdgesData.forEach(item => {
    const { id, source, target, type } = item.getModel();
    let tempLine = {
      ...item.getModel(),
      fromId: Number(source),
      toId: Number(target),
      // 官方文档说默认值是 line，但是我这里获取的却是 quadratic https://g6.antv.antgroup.com/api/items/edge-properties
      type: type === 'quadratic' ? "1" : "2"
    }
    if (!isNaN(parseInt(id))) {
      tempLine = {
        ...tempLine,
        id: parseInt(id),
      };
    } else {
      delete tempLine.id
    }
    result.push(tempLine);
  })
  return result;
}

const edgesToG6 = (serverEdgesData) => {
  const result = [];
  serverEdgesData.forEach(item => {
    const { id, fromId, toId } = item;
    let edge = {
      id: `${id}-edge`,
      source: fromId?.toString(),
      target: toId?.toString(),
      // type: "quadratic"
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
