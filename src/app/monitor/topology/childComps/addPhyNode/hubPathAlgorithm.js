import { topoNodeData } from "../../constant";
import { formatEdgeLabel } from "../../g6Assets/utils";
// "hubList": [
//     { //         "updatedTime": 1740401146000, "updatedBy": "tianmeng", "metaClass": "hubDevice", //         "ip": null, "bizDepartment": null, "icon": null, //         "description": null, "label": "hubDevice_192.168.200.12_1", "mac": null, //         "monitorState": "0", "manufacturer": null, "bizUser": null, //         "monitorTemplate": null, "bizBusiness": null, "createdBy": "tianmeng", "metaTemplate": "resource", //         "name": "hubDevice_192.168.200.12_1", "createdTime": 1740401146000, "model": null, //         "id": 1066, "workingState": "unknown" //     }
// ],
// "linkList": [
//     { "toId": 1066, "toPortAbbr": null, "fromPort": null, "metaClass": "PhysicalLink", "icon": null, "description": null, //         "fromPortAbbr": null, "linkSource": "0", "mac": null, "monitorState": "0", "manufacturer": null, "bizUser": null, //         "uplinkDirection": "from", "createdTime": 1741137713000, "model": null, "id": 1154, "getDataDirection": "from", //         "fromIndex": null, "updatedTime": 1741137713000, "toClass": "hubDevice", "updatedBy": "rqs", "toIndex": null, //         "bandwidth": null, "loopedTag": "0", "ip": null, "bizDepartment": null, "toPort": null, "fromPortName": null, //         "label": "擦", "fromId": 1045, "fromClass": "unknownSwitch", "toPortName": null, "monitorTemplate": null, //         "stpStatus": "0", "bizBusiness": null, "toIp": null, "createdBy": "rqs", "metaTemplate": "resource", //         "name": "PhysicalLink_192.168.200.12", "fromIp": "192.168.200.12", "cableType": "0", "linkType": "0", //         "workingState": "unknown" //     }
// ]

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
      // params typeof source: graph 图中已经存在的节点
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

export const drawHubPath = ({ needToDraw, linkList, hubList, self }) => {

  const center = self.graph.getViewPortCenterPoint();
  const graphCenter = self.graph.getCanvasByPoint(center.x, center.y);
  const startPoint = {
    x: center.x - graphCenter.x,
    y: center.y - graphCenter.y,
  };


  const currentDrawResource = [];
  Object.keys(needToDraw).forEach((key, groupIndex) => {
    if (needToDraw[key]) {
      const elements = needToDraw[key];
      // 先画节点
      const rectSize = Math.ceil(Math.sqrt(elements.filter(item => item.type === 'node' && !item.source).length));
      elements.forEach((item, index) => {

        if (item.source === 'graph' || currentDrawResource.includes(item.id)) {
          return;
        }
        if (item.type === "node") {
          const newHub = hubList.find(node => node.id === item.id);
          const row = Math.floor(index / rectSize);
          const col = (index % rectSize) + 1;

          const addModel = {
            mac: newHub.mac,
            resourceClass: newHub.metaClass,
            resourceId: newHub.id,
            resourceType: "2",
            label: newHub.label,
            img: self.__getResourceIcon(newHub),
            type:
              self.topoConfig.nodeStyle === "normal"
                ? "topo-node"
                : "topo-node-card",
            config: { ...topoNodeData.config, resourceInfo: { ...newHub } },
            x: startPoint.x + 125 * col + (groupIndex + 1) * 100,
            y: startPoint.y + 100 * row + (groupIndex + 1) * 100,
          };

          const node = self.createNode(newHub, null, addModel);
          currentDrawResource.push(newHub.id);
        }
      })

      // 再画链路
      elements.forEach((item) => {
        if (item.source === 'graph' || currentDrawResource.includes(item.id)) {
          return;
        }
        if (item.type === "link") {
          const newLink = linkList.find(link => link.id === item.id);
          let edge = {
            ...newLink,
            id: `temp_${newLink.id}`,
            config: { resourceInfo: null, arrow: "topo-line" },
            source: "",
            target: "",
            label: newLink.label,
            resourceClass: newLink.metaClass,
            resourceId: newLink.id,
            style: {},
            labelCfg: {
              style: {
                fill: self.topoConfig.labelColor,
              },
            },
            fromResourceId: newLink.fromId,
            toResourceId: newLink.toId,
          };

          const allNodes = self.graph.getNodes();
          const source = allNodes.filter(
            (node) => node.getModel().resourceId === newLink.fromId
          )[0];
          const target = allNodes.filter(
            (node) => node.getModel().resourceId === newLink.toId
          )[0];



          edge.source = source.getModel().id;
          edge.target = target.getModel().id;
          edge.config.resourceInfo = { ...newLink };
          if (newLink.stpStatus) {
            edge.stpStatus = newLink.stpStatus;
          }

          // 默认链路名称处理
          edge.config.linkLabelType = self.topoConfig.linkLabelType;
          edge.label = formatEdgeLabel(edge);

          self.graph.addItem("edge", edge);
          self.graph.emit("aftercreateedge");
          currentDrawResource.push(newLink.id);
        }
      })
    }
  })
}
