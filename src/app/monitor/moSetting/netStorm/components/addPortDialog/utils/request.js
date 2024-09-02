import resourceService from "@/api/cmdb/resourceService.js";
import { getArray, getObject, list2Map } from "@/utils/index";
import { queryPhysicalLink } from "../../../utils/request";

export const queryPortList = async ({ vm, resourceId, selected = {} }) => {
  const model = {
    metaClass: "Resource",
    pageNum: 1,
    pageSize: 1,
    filters: [
      vm.__newFilter({ column: "id", comparison: "EQ", params: resourceId }),
    ],
  };
  const result = {
    list: [],
    res: null,
  };

  await resourceService
    .pageObject({ data: model, query: { components: "ports" } })
    .then((res) => {
      if (res.status == 200) {
        const rows = getArray(res.data.rows);
        const resource = getObject(rows[0]);
        const portList = getArray(resource.ports)
          .filter((item) => {
            return item.type !== "逻辑端口";
          })
          .map((item) => {
            item.portLabel = item.name;
            item.portVlan = item.vlan;
            item.portIndex = item.index;
            return item;
          });
        result.list = portList.filter(
          (port) => !selected.includes(port.portIndex)
        );
        result.res = res;
      } else {
        this.$error("读取失败", res);
      }
    })
    .catch((err) => {
      this.$error("读取失败", err);
    });

  return result;
};

export const queryPortListWithPeerIp = async ({ vm, resourceId, selected }) => {
  const result = { list: [] };
  const promList = [];
  promList.push(queryPhysicalLink({ vm, resourceIds: [resourceId] }));
  promList.push(queryPortList({ vm, resourceId, selected }));

  await Promise.all(promList).then((resList) => {
    const [{ list: phyLinkList }, { list: portList }] = resList;
    let portMap = list2Map({ list: portList, key: "portIndex" });

    phyLinkList.forEach((link) => {
      if (link.fromId === resourceId) {
        if (portMap.has(link.fromIndex)) {
          portMap.get(link.fromIndex)._peerIp = link.toIp;
          portMap.get(link.fromIndex)._peerResCls = link.toClass;
        }
      } else if (link.toId === resourceId) {
        if (portMap.has(link.toIndex)) {
          portMap.get(link.toIndex)._peerIp = link.fromIp;
          portMap.get(link.toIndex)._peerResCls = link.fromClass;
        }
      }
    });

    portMap = null;

    result.list = portList;
  });

  return result;
};
