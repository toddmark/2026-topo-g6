const nodesToServer = (g6NodesData) => {
  const result = [];
  g6NodesData.forEach((item) => {
    const { x, y, width, height, img, label, type, id } = item.getModel();
    let tempItem = {
      config: {
        additionalProp1: {},
        additionalProp2: {},
        additionalProp3: {},
      },
      height,
      img,
      label,
      // name: "string",
      parentId: 0,
      // resourceClass: "string",
      resourceId: 0,
      // resourceType: "string",
      // showHalo: "string",
      // showLabel: "string",
      // topologyId: 1,
      type,
      width,
      x,
      y,
    };
    tempItem = id.includes("temp") ? tempItem : { ...tempItem, id };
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
    console.log('item model', item.getModel());
    const { id, source, target } = item.getModel();
    let tempLine = {
      "config": {
        "additionalProp1": {},
        "additionalProp2": {},
        "additionalProp3": {}
      },
      "fromId": Number(source),
      // "fromResourceId": 0,
      // "label": "string",
      // "resourceId": 0,
      "shape": "1", //形状 数据字典1：直线 2：弧线 3：折线 4：曲线
      "showHalo": "1", //显示颜色：1：显示 2：不显示
      "style": {
        "additionalProp1": {},
        "additionalProp2": {},
        "additionalProp3": {}
      },
      "toId": Number(target),
      // "toResourceId": 0,
      // "topologyId": 0,
      "type": "1" //线类型 数据字典：1：实线 2：虚线
    }
    tempLine = id ? { ...tempLine, id: parseInt(id) } : tempLine;
    result.push(tempLine);
  })
  return result;
}

const edgesToG6 = (serverEdgesData) => {
  const result = [];
  serverEdgesData.forEach(item => {
    const { id, fromId, toId } = item;
    let edge = {
      id: `edge-${id}`,
      source: fromId?.toString(),
      target: toId?.toString(),
      // type: "line"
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
