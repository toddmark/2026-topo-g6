export const handleHubPath = ({ nodes, linkList, hubList, graph }) => {
  // 以遍历新添加的节点为起点开始查找，如果发现返回的链路fromId或者toId中包含遍历的节点，那么以该节点为起点，继续查找链路另一端
  //* todo: 这个算法有的优化空间，目标： 起始端点为已知端点，在一组端点和一组包含端点的线中，找到通路，且结束端点必须在已知端点中
  function getLinkByPoint(currentPath, point, existedLinks) {
    console.log("🚀 ~ getLinkByPoint ", currentPath, point, existedLinks)
    linkList.forEach((item) => {
      if (existedLinks.includes(item.id)) {
        return;
      }
      // 如果有链路的两端一段包含新添加的节点，另一端在hubList中，那么就画出这条链路
      if (item.fromId === point && hubListIds.includes(item.toId)) {
        // 线
        currentPath.push({ id: item.id, type: "link" });
        existedLinks.push(item.id);
        // 点
        currentPath.push({ id: item.toId, type: "node" });
        // 根据新的点继续查找链路
        getLinkByPoint(currentPath, item.toId, existedLinks);
      } else if (item.toId === point && hubListIds.includes(item.fromId)) {
        // 线
        currentPath.push({ id: item.id, type: "link" });
        existedLinks.push(item.id);
        // 点
        currentPath.push({ id: item.fromId, type: "node" });
        // 根据新的点继续查找链路
        getLinkByPoint(currentPath, item.fromId, existedLinks);
      } else if (item.fromId === point && inGraphResourceIds.includes(item.toId)) {
        // 终点
        currentPath.push({ id: item.id, type: "link" });
        currentPath.push({ id: item.toId, type: "node", source: "graph" });
      } else if (item.toId === point && inGraphResourceIds.includes(item.fromId)) {
        // 终点
        currentPath.push({ id: item.id, type: "link" });
        currentPath.push({ id: item.fromId, type: "node", source: "graph" });
      }
    });
  }

  const inGraphResourceIds = graph.getNodes().map((item) => item.getModel().resourceId);
  const hubListIds = hubList.map((item) => item.id);
  const needToDraw = {};
  nodes.map(item => item.resourceId).forEach((startPointId) => {
    if (linkList.length > 0) {
      needToDraw[startPointId] = [{ id: startPointId, type: "node", source: "graph" }];
      getLinkByPoint(needToDraw[startPointId], startPointId, []);

      if (needToDraw[startPointId].length === 1) {
        needToDraw[startPointId] = null;
      }
      console.log("needtodraw", needToDraw,);
    }
  });

  return needToDraw
}
