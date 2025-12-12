const mock = {
  904: {
    ip: "192.168.200.32",
    label: "MACH-FC3700",
    linkList: [],
    lldpData: [],
    metaClass: "hirschmann",
    name: "hirschmann_192.168.200.32",
    nodeList: [],
    resourceId: 904,
  },
};

// 找出数据中图元和链路新增和变更的信息
function filterNewData({ resourceIds, currentResult, currentItem, type }) {
  if (type === 'link' && !currentItem.id) {
    return true;
  }

  // 1. 检查当前项是否在currentResult中存在，如果存在则返回false
  const isInCurrentResult = currentResult.some(
    (item) => item.id === currentItem.id
  );
  if (isInCurrentResult) {
    return false;
  }

  // 2. 检查当前项是否在resourceIds中存在
  const isInResourceIds = resourceIds.includes(currentItem.id);
  if (isInResourceIds) {
    // 在resourceIds中存在，且linkCurrent为'change'，返回true
    return currentItem.linkCurrent === "change";
  } else {
    // 不在resourceIds中，返回true
    return true;
  }
}

// 分析lldp 数据，各不同结果的数据做标记为后续处理
// resourceIds: 当前已存在的资源ID数组，用于过滤已匹配节点
// data: 服务端返回的lldp拓扑数据，包含各设备及其nodeList
const handleServerData = ({ resourceIds, data }) => {
  if (!data || !resourceIds || !resourceIds.length) return [];

  // 确保resourceIds是字符串数组，方便比较
  const stringResourceIds = resourceIds.map((id) => String(id));

  const result = { nodes: [], links: [] };

  // 遍历data中的每个设备项
  Object.values(data).forEach((device) => {
    if (device.nodeList && device.nodeList.length) {
      // 遍历设备的nodeList，找出不在resourceIds中的节点
      const unmatchedNodes = device.nodeList.filter((node) => {
        // 假设节点的ID属性是resourceId或id，需要根据实际数据结构调整
        return filterNewData({
          resourceIds,
          currentResult: result.nodes,
          currentItem: node,
          type: 'node',
        });
      });

      // 将匹配的节点添加到结果中
      unmatchedNodes.forEach((node) => {
        result.nodes.push(node);
      });
    }
  });

  // 遍历data中的每个设备项，处理linkList
  Object.values(data).forEach((device) => {
    if (device.linkList && device.linkList.length) {
      // 遍历设备的linkList，找出不在resourceIds中的链接
      const unmatchedLinks = device.linkList.filter((link) => {
        return filterNewData({
          resourceIds,
          currentResult: result.links,
          currentItem: link,
          type: 'link',
        });
      });

      // 将匹配的链接添加到结果中
      unmatchedLinks.forEach((link) => {
        result.links.push(link);
      });
    }
  });
  console.log("🚀 发生变化的数据", result);
  return result;
};

export { handleServerData };
