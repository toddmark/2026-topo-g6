import resourceService from "@/api/cmdb/resourceService.js";
import stormService from "@/api/monitor/netStormSetting.js";
import { getArray, list2Map } from "@/utils/index";
import { formatStormNodeConfigList } from "./format";

export const queryPhysicalLink = async ({ vm, resourceIds = [] }) => {
  const model = {
    metaClass: "PhysicalLink",
    pageNum: 1,
    pageSize: 100000,
    filters: [
      vm.__newFilter({
        column: "fromId",
        comparison: "IN",
        params: resourceIds,
        condition: "OR",
      }),
      vm.__newFilter({
        column: "toId",
        comparison: "IN",
        params: resourceIds,
        condition: "AND",
      }),
    ],
    order: "",
    sort: {
      column: "updatedTime",
      order: "desc",
    },
  };
  const result = {
    list: [],
    res: null,
  };

  await resourceService
    .pageObject({ data: model })
    .then((res) => {
      if (res.status == 200) {
        // const rows = getArray(res.data.rows);
        // let linkIdMap = list2Map({ list: rows, key: "id" });
        // const links = Array.from(linkIdMap.values());
        // linkIdMap = null;
        // console.log(links)

        result.list = getArray(res.data.rows);
      } else {
        this.$error("读取失败", res);
      }
    })
    .catch((err) => {
      this.$error("读取失败", err);
    });

  return result;
};

export const queryLinkData = async ({ resourceIds, vm }) => {
  const result = {
    list: [],
    linkList: [],
    res: null,
  };

  try {
    const res = await stormService.linkData({ resourceIds });

    if (res.status === 200) {
      let resourceList = getArray(res.data).reduce((list, item) => {
        if (resourceIds.includes(item.resourceId)) {
          // format item of portList
          item.portList = getArray(item.portList).map((port) => {
            port.portLabel = port.name;
            port.portVlan = port.vlan;
            port.portIndex = port.index;

            return port;
          });
          list.push(item);
        }

        return list;
      }, []);

      const { stormNodeConfigList, resourceLinks } =
        await formatStormNodeConfigList({
          stormNodeConfigList: resourceList,
          vm,
        });

      result.list = stormNodeConfigList;
      result.linkList = resourceLinks;
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const exportRules = async ({ ruleIds }) => {
  return stormService.exportRules(ruleIds);
};
