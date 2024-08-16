import { getArray, list2Map } from "@/utils/index";
import { queryPhysicalLink } from "./request";

export const formatStormNodeConfigList = async ({
  stormNodeConfigList,
  vm,
}) => {
  stormNodeConfigList = getArray(stormNodeConfigList);
  const resourceIds = stormNodeConfigList.map((item) => item.resourceId);
  const { list: phyLinkList } = await queryPhysicalLink({ resourceIds, vm });
  const allPortList = stormNodeConfigList.reduce((allPortList, resource) => {
    allPortList = [...allPortList, ...resource.portList];

    return allPortList;
  }, []);

  let portMap = list2Map({ list: allPortList, key: "portIndex" });
  let stormNodeConfigMap = list2Map({
    list: stormNodeConfigList,
    key: "resourceId",
  });
  const resourceLinks = [];

  phyLinkList.forEach((link) => {
    if (stormNodeConfigMap.has(link.fromId)) {
      if (portMap.has(link.fromIndex)) {
        portMap.get(link.fromIndex)._peerIp = link.toIp;
        portMap.get(link.fromIndex)._peerResCls = link.toClass;
      }
      resourceLinks.push(link);
    } else if (stormNodeConfigMap.has(link.toId)) {
      if (portMap.has(link.toIndex)) {
        portMap.get(link.toIndex)._peerIp = link.fromIp;
        portMap.get(link.toIndex)._peerResCls = link.fromClass;
      }
      resourceLinks.push(link);
    }
  });

  portMap = null;
  stormNodeConfigMap = null;

  return { stormNodeConfigList, resourceLinks };
};
