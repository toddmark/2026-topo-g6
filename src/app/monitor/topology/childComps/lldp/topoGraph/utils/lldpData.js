const mock = {
  "904": {
    "ip": "192.168.200.32",
    "label": "MACH-FC3700",
    "linkList": [],
    "lldpData": [],
    "metaClass": "hirschmann",
    "name": "hirschmann_192.168.200.32",
    "nodeList": [],
    "resourceId": 904
  }
}

// 分析lldp 数据，各不同结果的数据做标记为后续处理
// resourceIds: 当前已存在的资源ID数组，用于过滤已匹配节点
// data: 服务端返回的lldp拓扑数据，包含各设备及其nodeList
const handleServerData = ({resourceIds, data}) => {

  if (!data || !resourceIds || !resourceIds.length) return [];

  // 确保resourceIds是字符串数组，方便比较
  const stringResourceIds = resourceIds.map(id => String(id));

  const result = {nodes: [], links: []};

  // 遍历data中的每个设备项
  Object.values(data).forEach(device => {
    if (device.nodeList && device.nodeList.length) {
      // 遍历设备的nodeList，找出不在resourceIds中的节点
      const unmatchedNodes = device.nodeList.filter(node => {
        // 假设节点的ID属性是resourceId或id，需要根据实际数据结构调整
        const nodeId = String(node.id);
        return !stringResourceIds.includes(nodeId);
      });

      // 将匹配的节点添加到结果中
      unmatchedNodes.forEach(node => {
        const exists = result.nodes.some(n => String(n.id) === String(node.id));
        if (!exists || !node.id) {
          result.nodes.push(node);
        }
      });
    }
  });

  // 遍历data中的每个设备项，处理linkList
  Object.values(data).forEach(device => {
    if (device.linkList && device.linkList.length) {
      // 遍历设备的linkList，找出不在resourceIds中的链接
      const unmatchedLinks = device.linkList.filter(link => {
        // 假设链接的source和target属性是resourceId或id，需要根据实际数据结构调整
        const linkId = String(link.id);
        return !stringResourceIds.includes(linkId);
      });

      // 将匹配的链接添加到结果中
      unmatchedLinks.forEach(link => {
        const exists = result.links.some(l => String(l.id) === String(link.id));
        // id 不存在是新资源
        if (!exists || !link.id) {
          result.links.push(link);
        }
      });
    }
  });
  console.log("🚀 需要绘制的原始数据", result);
  return result;
};

export {
  handleServerData,
}
