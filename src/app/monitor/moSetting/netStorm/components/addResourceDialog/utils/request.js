import stormService from "@/api/monitor/netStormSetting.js";
import { formatStormNodeConfigList } from "../../../utils/format";
import { getArray } from "@/utils/index";

export const queryLinkData = async ({ selection, vm }) => {
  const result = {
    list: [],
    linkList: [],
    res: null,
  };

  try {
    const resourceIds = selection.map((item) => item.id);
    const res = await stormService.linkData({ resourceIds });

    if (res.status === 200) {
      // 第一版查出了对端设备，因此需过滤掉对端设备
      // 如果第二版接口不再返回对端设备，那么不用过滤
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
