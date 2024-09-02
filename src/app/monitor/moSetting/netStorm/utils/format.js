import { getArray, list2Map } from "@/utils/index";
import { queryPhysicalLink } from "./request";

export const formatStormNodeConfigList = async ({
  stormNodeConfigList,
  vm,
}) => {
  stormNodeConfigList = getArray(stormNodeConfigList);
  const resourceIds = stormNodeConfigList.map((item) => item.resourceId);
  const { list: phyLinkList } = await queryPhysicalLink({ resourceIds, vm });
  let stormNodeConfigMap = stormNodeConfigList.reduce((map, resource) => {
    map.set(
      resource.resourceId,
      list2Map({ list: resource.portList, key: "portIndex" })
    );
    return map;
  }, new Map());
  const resourceLinks = [];

  phyLinkList.forEach((link) => {
    if (stormNodeConfigMap.has(link.fromId)) {
      const portMap = stormNodeConfigMap.get(link.fromId);
      if (portMap.has(link.fromIndex)) {
        portMap.get(link.fromIndex)._peerIp = link.toIp;
        portMap.get(link.fromIndex)._peerResCls = link.toClass;
      }
      resourceLinks.push(link);
    }

    if (stormNodeConfigMap.has(link.toId)) {
      const portMap = stormNodeConfigMap.get(link.toId);
      if (portMap.has(link.toIndex)) {
        portMap.get(link.toIndex)._peerIp = link.fromIp;
        portMap.get(link.toIndex)._peerResCls = link.fromClass;
      }
      resourceLinks.push(link);
    }
  });

  stormNodeConfigMap = null;

  return { stormNodeConfigList, resourceLinks };
};
